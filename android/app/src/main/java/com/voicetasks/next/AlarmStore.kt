package com.voicetasks.next

import android.content.Context
import org.json.JSONObject
import org.json.JSONArray

data class StoredAlarm(val id:String,val text:String,val at:Long)

object AlarmStore {
    private const val PREFS="voice_tasks_alarms"
    private const val TRIGGERED_PREFS="voice_tasks_triggered_alarms"
    private const val JOURNAL_PREFS="voice_tasks_alarm_journal"
    @Synchronized fun journal(c:Context):JSONArray{
        val raw=c.getSharedPreferences(JOURNAL_PREFS,0).getString("events","[]")?:"[]"
        return try{JSONArray(raw)}catch(_:Exception){JSONArray()}
    }
    @Synchronized fun record(c:Context,id:String,event:String){
        if(id.isBlank()) return
        val old=journal(c)
        val next=JSONArray()
        for(i in maxOf(0,old.length()-199) until old.length()) next.put(old.optJSONObject(i))
        next.put(JSONObject().put("id",id).put("event",event).put("at",System.currentTimeMillis()))
        c.getSharedPreferences(JOURNAL_PREFS,0).edit().putString("events",next.toString()).apply()
    }
    fun put(c:Context,a:StoredAlarm){ c.getSharedPreferences(PREFS,0).edit().putString(a.id,JSONObject().put("text",a.text).put("at",a.at).toString()).apply() }
    fun remove(c:Context,id:String){ c.getSharedPreferences(PREFS,0).edit().remove(id).apply() }
    fun markTriggered(c:Context,id:String){ c.getSharedPreferences(TRIGGERED_PREFS,0).edit().putBoolean(id,true).apply() }
    fun clearTriggered(c:Context,id:String){ c.getSharedPreferences(TRIGGERED_PREFS,0).edit().remove(id).apply() }
    fun triggeredIds(c:Context):List<String> = c.getSharedPreferences(TRIGGERED_PREFS,0).all.filterValues{it==true}.keys.toList()
    fun all(c:Context):List<StoredAlarm>{
        return c.getSharedPreferences(PREFS,0).all.mapNotNull { (id,v) ->
            try { val j=JSONObject(v as String); StoredAlarm(id,j.optString("text"),j.getLong("at")) } catch(_:Exception){ null }
        }
    }
}
