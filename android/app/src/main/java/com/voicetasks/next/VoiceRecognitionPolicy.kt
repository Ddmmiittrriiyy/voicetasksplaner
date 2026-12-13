package com.voicetasks.next

internal object VoiceRecognitionPolicy {
    fun isEnglish(language:String)=language.equals("en",true)||language.startsWith("en-",true)
    fun primaryLanguage(language:String)=if(isEnglish(language)) "en-GB" else language
    fun nextNativeLanguage(language:String):String?=if(language.equals("en-GB",true)) "en-US" else null
    fun externalLanguage(language:String)=if(isEnglish(language)) "en-US" else language
    fun acceptsTranscript(language:String,text:String):Boolean{
        if(text.isBlank()) return false
        if(!isEnglish(language)) return true
        val latin=text.count{Character.UnicodeScript.of(it.code)==Character.UnicodeScript.LATIN}
        val cyrillic=text.count{Character.UnicodeScript.of(it.code)==Character.UnicodeScript.CYRILLIC}
        // Allow names and mixed-language tasks, but reject predominantly Cyrillic output.
        return cyrillic<=latin
    }
}
