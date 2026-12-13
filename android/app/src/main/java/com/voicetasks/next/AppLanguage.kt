package com.voicetasks.next

import android.content.Context

object AppLanguage {
    private const val PREFS="voice_tasks_ui_language"
    fun set(c:Context,lang:String){
        if(lang in listOf("ru","uk","en")) c.getSharedPreferences(PREFS,0).edit().putString("lang",lang).apply()
    }
    fun get(c:Context):String=c.getSharedPreferences(PREFS,0).getString("lang","ru")?:"ru"
    fun label(c:Context,ru:String,uk:String,en:String):String=when(get(c)){
        "uk"->uk
        "en"->en
        else->ru
    }
}
