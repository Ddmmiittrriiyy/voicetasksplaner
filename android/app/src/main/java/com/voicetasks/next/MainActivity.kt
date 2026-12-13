package com.voicetasks.next

import android.Manifest
import android.app.Activity
import android.app.AlarmManager
import android.app.NotificationManager
import android.os.PowerManager
import android.provider.Settings
import android.net.Uri
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.webkit.WebView
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.widget.Toast
import org.json.JSONObject

class MainActivity:Activity(){
    companion object{
        private const val REQ_AUDIO=100
        private const val REQ_SETUP_AUDIO=102
        private const val REQ_NOTIFICATIONS=101
        private const val REQ_IMPORT=2001
        private const val REQ_EXPORT=2002
        private const val REQ_VOICE_FALLBACK=2003
    }

    private lateinit var web:WebView
    private var speechRecognizer:SpeechRecognizer?=null
    private var pendingVoiceLanguage:String?=null
    private var voiceFallbackOpen=false
    private var pendingExportJson:String?=null

    override fun onCreate(b:Bundle?){
        super.onCreate(b)
        AlarmService.ensureAlarmChannel(this)
        web=WebView(this)
        setContentView(web)

        web.settings.javaScriptEnabled=true
        web.settings.domStorageEnabled=true
        web.settings.mediaPlaybackRequiresUserGesture=false
        val loader=WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web.webViewClient=object:WebViewClientCompat(){
            override fun shouldInterceptRequest(view:WebView, request:WebResourceRequest):WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
        }
        web.settings.allowFileAccess=false
        web.addJavascriptInterface(AndroidBridge(this),"AndroidBridge")

        web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        val setup=getSharedPreferences("setup_v21",MODE_PRIVATE)
        if(!setup.getBoolean("runtimeRequested",false)){
            setup.edit().putBoolean("runtimeRequested",true).apply()
            if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
                requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO),REQ_SETUP_AUDIO)
            }else requestNotificationPermission()
        }
    }

    private fun requestNotificationPermission(){
        if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS),REQ_NOTIFICATIONS)
        }
    }

    fun permissionStatus():String {
        val am=getSystemService(AlarmManager::class.java)
        val nm=getSystemService(NotificationManager::class.java)
        val pm=getSystemService(PowerManager::class.java)
        val channel=nm.getNotificationChannel("voice_tasks2_alarm")
        return JSONObject()
            .put("microphone",checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)
            .put("notifications",nm.areNotificationsEnabled())
            .put("exact",Build.VERSION.SDK_INT<31 || am.canScheduleExactAlarms())
            .put("fullscreen",Build.VERSION.SDK_INT<34 || nm.canUseFullScreenIntent())
            .put("batteryUnrestricted",pm.isIgnoringBatteryOptimizations(packageName))
            .put("alarmChannel",channel==null || channel.importance>=NotificationManager.IMPORTANCE_HIGH)
            .toString()
    }

    fun openPermissionSetting(kind:String){
        runOnUiThread{
            val uri=Uri.parse("package:"+packageName)
            val target=when(kind){
                "exact" -> if(Build.VERSION.SDK_INT>=31) Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,uri) else null
                "fullscreen" -> if(Build.VERSION.SDK_INT>=34) Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,uri) else null
                "notifications","alarmChannel" -> Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,packageName)
                "batteryUnrestricted" -> Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
                else -> Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,uri)
            }
            if(target!=null) try{startActivity(target)}catch(_:Exception){
                startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,uri))
            }
        }
    }

    fun startVoiceRecognition(language:String){
        runOnUiThread{
            if(pendingVoiceLanguage!=null || voiceFallbackOpen) return@runOnUiThread
            val selected=VoiceRecognitionPolicy.primaryLanguage(language)
            if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
                pendingVoiceLanguage=selected
                requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO),REQ_AUDIO)
                return@runOnUiThread
            }
            startVoiceRecognitionGranted(selected)
        }
    }

    private fun releaseVoiceRecognizer(){
        val old=speechRecognizer
        speechRecognizer=null
        try{old?.destroy()}catch(_:Exception){}
    }

    private fun voiceIntent(language:String)=Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply{
        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        putExtra(RecognizerIntent.EXTRA_LANGUAGE,language)
        putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE,language)
        putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1)
        putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,false)
        if(Build.VERSION.SDK_INT>=34) putExtra(RecognizerIntent.EXTRA_ENABLE_LANGUAGE_DETECTION,false)
    }

    private fun startVoiceRecognitionGranted(language:String){
        releaseVoiceRecognizer()
        pendingVoiceLanguage=language
        val available=try{SpeechRecognizer.isRecognitionAvailable(this)}catch(_:Exception){false}
        if(!available){
            startVoiceFallback(VoiceRecognitionPolicy.externalLanguage(language))
            return
        }

        try{
            val recognizer=SpeechRecognizer.createSpeechRecognizer(this)
            speechRecognizer=recognizer
            recognizer.setRecognitionListener(object:RecognitionListener{
                override fun onReadyForSpeech(params:Bundle?){}
                override fun onBeginningOfSpeech(){}
                override fun onRmsChanged(rmsdB:Float){}
                override fun onBufferReceived(buffer:ByteArray?){}
                override fun onEndOfSpeech(){}
                override fun onError(error:Int){
                    if(speechRecognizer!==recognizer || pendingVoiceLanguage!=language || voiceFallbackOpen)return
                    handleNativeVoiceFailure(language,error)
                }
                override fun onResults(results:Bundle?){
                    if(speechRecognizer!==recognizer || pendingVoiceLanguage!=language || voiceFallbackOpen)return
                    val text=results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                    if(text.isNullOrBlank()){
                        sendVoiceError(0)
                    }else if(!VoiceRecognitionPolicy.acceptsTranscript(language,text)){
                        val next=VoiceRecognitionPolicy.nextNativeLanguage(language)
                        if(next!=null){
                            Toast.makeText(this@MainActivity,"Please repeat in English",Toast.LENGTH_SHORT).show()
                            startVoiceRecognitionGranted(next)
                        }else sendVoiceError(SpeechRecognizer.ERROR_NO_MATCH)
                    }else sendVoiceResult(text)
                }
                override fun onPartialResults(partialResults:Bundle?){}
                override fun onEvent(eventType:Int,params:Bundle?){}
            })
            recognizer.startListening(voiceIntent(language))
        }catch(_:Exception){
            handleNativeVoiceFailure(language,SpeechRecognizer.ERROR_CLIENT)
        }
    }

    private fun handleNativeVoiceFailure(language:String,error:Int){
        val engineFailure=error==SpeechRecognizer.ERROR_CLIENT ||
            error==SpeechRecognizer.ERROR_SERVER ||
            error==SpeechRecognizer.ERROR_SERVER_DISCONNECTED
        val languageFailure=VoiceRecognitionPolicy.isEnglish(language) &&
            (error==SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED ||
             error==SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE)
        if(engineFailure || languageFailure){
            val next=VoiceRecognitionPolicy.nextNativeLanguage(language)
            if(next!=null){
                Toast.makeText(this,"Please repeat in English",Toast.LENGTH_SHORT).show()
                startVoiceRecognitionGranted(next)
            }else startVoiceFallback(VoiceRecognitionPolicy.externalLanguage(language))
        }else sendVoiceError(error)
    }

    private fun startVoiceFallback(language:String){
        if(voiceFallbackOpen)return
        releaseVoiceRecognizer()
        pendingVoiceLanguage=language
        voiceFallbackOpen=true
        val intent=voiceIntent(language).apply{
            putExtra(RecognizerIntent.EXTRA_PROMPT,AppLanguage.label(this@MainActivity,"Говорите","Говоріть","Speak now"))
        }
        try{
            startActivityForResult(intent,REQ_VOICE_FALLBACK)
        }catch(_:ActivityNotFoundException){
            sendVoiceError(-1)
        }catch(_:Exception){
            sendVoiceError(-2)
        }
    }

    private fun sendVoiceResult(text:String){
        releaseVoiceRecognizer()
        voiceFallbackOpen=false
        pendingVoiceLanguage=null
        val js="window.startVoiceResult && window.startVoiceResult("+JSONObject.quote(text)+");"
        runOnUiThread{ web.evaluateJavascript(js,null) }
    }

    private fun sendVoiceError(code:Int){
        releaseVoiceRecognizer()
        voiceFallbackOpen=false
        pendingVoiceLanguage=null
        runOnUiThread{ web.evaluateJavascript("window.startVoiceError && window.startVoiceError("+code+");",null) }
    }

    fun exportTasks(json:String,filename:String){
        runOnUiThread{
            pendingExportJson=json
            val intent=Intent(Intent.ACTION_CREATE_DOCUMENT).apply{
                addCategory(Intent.CATEGORY_OPENABLE)
                type="application/json"
                putExtra(Intent.EXTRA_TITLE,filename)
            }
            startActivityForResult(intent,REQ_EXPORT)
        }
    }

    fun importTasks(){
        runOnUiThread{
            val intent=Intent(Intent.ACTION_OPEN_DOCUMENT).apply{
                addCategory(Intent.CATEGORY_OPENABLE)
                type="application/json"
            }
            startActivityForResult(intent,REQ_IMPORT)
        }
    }

    override fun onActivityResult(requestCode:Int,resultCode:Int,data:Intent?){
        super.onActivityResult(requestCode,resultCode,data)

        if(requestCode==REQ_VOICE_FALLBACK){
            val language=pendingVoiceLanguage
            if(!voiceFallbackOpen || language==null)return
            if(resultCode==RESULT_OK){
                val text=data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
                if(text.isNullOrBlank()) sendVoiceError(0)
                else if(!VoiceRecognitionPolicy.acceptsTranscript(language,text)) sendVoiceError(SpeechRecognizer.ERROR_NO_MATCH)
                else sendVoiceResult(text)
            }else{
                sendVoiceError(-4)
            }
            return
        }

        if(resultCode!=RESULT_OK) return
        val uri=data?.data ?: return

        when(requestCode){
            REQ_EXPORT -> {
                try{
                    contentResolver.openOutputStream(uri)?.use{
                        it.write((pendingExportJson?:"[]").toByteArray(Charsets.UTF_8))
                    }
                    Toast.makeText(this,AppLanguage.label(this,"Экспорт сохранён","Експорт збережено","Export saved"),Toast.LENGTH_SHORT).show()
                }catch(_:Exception){
                    Toast.makeText(this,AppLanguage.label(this,"Не удалось сохранить экспорт","Не вдалося зберегти експорт","Could not save export"),Toast.LENGTH_SHORT).show()
                }finally{
                    pendingExportJson=null
                }
            }
            REQ_IMPORT -> {
                try{
                    val json=contentResolver.openInputStream(uri)?.bufferedReader()?.use{it.readText()} ?: return
                    val js="window.voiceTasksImportJson && window.voiceTasksImportJson("+JSONObject.quote(json)+");"
                    web.evaluateJavascript(js,null)
                }catch(_:Exception){
                    Toast.makeText(this,AppLanguage.label(this,"Не удалось прочитать файл","Не вдалося прочитати файл","Could not read the file"),Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    override fun onRequestPermissionsResult(requestCode:Int,permissions:Array<out String>,grantResults:IntArray){
        super.onRequestPermissionsResult(requestCode,permissions,grantResults)
        if(requestCode==REQ_SETUP_AUDIO){
            requestNotificationPermission()
            return
        }
        if(requestCode==REQ_AUDIO){
            val lang=pendingVoiceLanguage
            pendingVoiceLanguage=null
            if(lang!=null){
                if(grantResults.firstOrNull()==PackageManager.PERMISSION_GRANTED) startVoiceRecognitionGranted(lang)
                else sendVoiceError(-3)
            }
        }
    }

    override fun onDestroy(){
        pendingVoiceLanguage=null
        voiceFallbackOpen=false
        releaseVoiceRecognizer()
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed(){
        if(web.canGoBack()) web.goBack() else super.onBackPressed()
    }
}
