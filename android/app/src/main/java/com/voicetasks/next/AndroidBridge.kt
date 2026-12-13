package com.voicetasks.next

import android.webkit.JavascriptInterface

class AndroidBridge(private val activity:MainActivity) {
    @JavascriptInterface fun getCoreVersion()="2.1.0-dev1"
    @JavascriptInterface fun setUiLanguage(lang:String){ AppLanguage.set(activity,lang) }
    @JavascriptInterface fun getAlarmJournal()=AlarmStore.journal(activity).toString()
    @JavascriptInterface fun getPermissionStatus()=activity.permissionStatus()
    @JavascriptInterface fun openPermissionSetting(kind:String){ activity.openPermissionSetting(kind) }
    @JavascriptInterface fun scheduleAlarm(taskId:String,text:String,triggerAtMillis:Long){ AlarmStore.clearTriggered(activity,taskId); AlarmScheduler.schedule(activity,StoredAlarm(taskId,text,triggerAtMillis)) }
    @JavascriptInterface fun cancelAlarm(taskId:String){ AlarmScheduler.cancel(activity,taskId); AlarmStore.clearTriggered(activity,taskId) }
    @JavascriptInterface fun getTriggeredAlarmIds()=org.json.JSONArray(AlarmStore.triggeredIds(activity)).toString()
    @JavascriptInterface fun startListening(language:String){ activity.startVoiceRecognition(language) }
    @JavascriptInterface fun exportTasks(json:String,filename:String){ activity.exportTasks(json,filename) }
    @JavascriptInterface fun importTasks(){ activity.importTasks() }
}
