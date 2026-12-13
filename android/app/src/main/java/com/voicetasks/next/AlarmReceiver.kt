package com.voicetasks.next

import android.content.*
import android.os.Build

class AlarmReceiver:BroadcastReceiver(){
    override fun onReceive(c:Context,i:Intent){
        val id=i.getStringExtra("id")?:""
        val text=i.getStringExtra("text")?:AppLanguage.label(c,"Задача","Завдання","Task")

        if(id.isBlank() || AlarmStore.all(c).none { it.id==id }) return
        AlarmStore.remove(c,id)
        AlarmStore.record(c,id,"received")

        val serviceIntent=Intent(c,AlarmService::class.java).apply{
            action=AlarmService.ACTION_START
            putExtra(AlarmService.EXTRA_ID,id)
            putExtra(AlarmService.EXTRA_TEXT,text)
        }

        try{
            if(Build.VERSION.SDK_INT>=26) c.startForegroundService(serviceIntent)
            else c.startService(serviceIntent)
        }catch(_:Exception){
            AlarmStore.record(c,id,"service_failed")
        }
    }
}
