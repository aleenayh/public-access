import type {RefObject} from "react"
import { usePreferences, type ThemeOptions } from "../../context/PreferencesContext"
import {useButtonSounds, type SoundName, type WireUpOptions} from "button-sounds/react"

export function useButtonSfx(ref: RefObject<HTMLButtonElement | null>) {
    const { soundsOn, theme } = usePreferences();
    console.log(ref)

    const { sfx, options } = returnButtonSfxForTheme({ theme });
    console.log(`sfx: ${sfx}, options: ${options}, soundsOn: ${soundsOn}, theme: ${theme}`)

   return useButtonSounds(ref, sfx, {...options, volume: soundsOn ? 0.3 : 0});
}

  
function returnButtonSfxForTheme({ theme }: { theme: ThemeOptions }):{sfx:SoundName, options?: WireUpOptions} {
    switch (theme) {
        case "analog":
            return {sfx: "sd-distorted"}
        case "eighties":
            return {sfx: "tonal-on"}
        case "forum": 
            return {sfx: "rival-3"}
        case "dark":
        case "light":
            return {sfx: "kvm-switch"}
    }
  }