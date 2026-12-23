import React, {
	createContext,
	type ReactNode,
	useContext,
	useState,
} from "react";
import z from "zod";

export type ThemeOptions = "eighties" | "light" | "analog" | "forum" | "dark";
interface PreferencesContextValue {
	prefersReducedMotion: boolean;
	prefersImmediateDice: boolean;
	theme: ThemeOptions;
	saveMotionPreference: (prefersReducedMotion: boolean) => void;
	saveTheme: (theme: ThemeOptions) => void;
	saveImmediateDicePreference: (prefersImmediateDice: boolean) => void;
	soundsOn: boolean;
	saveSoundPreferences: (soundOn: boolean) => void;
}

// Create context
const PreferencesContext = createContext<PreferencesContextValue | undefined>(
	undefined,
); // Provider props

interface PreferencesProviderProps {
	children: ReactNode;
}

const savedPreferenceSchema = z
	.object({
		prefersReducedMotion: z.boolean().catch(false),
		prefersImmediateDice: z.boolean().catch(false),
		theme: z.enum(["eighties", "light", "analog", "forum", "dark"]).catch("analog"),
		soundsOn: z.boolean().catch(true)
	});


export const PreferencesProvider: React.FC<PreferencesProviderProps> = ({
	children,
}) => {
	const QUERY = "(prefers-reduced-motion: no-preference)";
	const mediaQueryList = window.matchMedia(QUERY);
	const osPrefersReducedMotion = !mediaQueryList.matches;
	const savedPreferences = savedPreferenceSchema.parse(
		JSON.parse(localStorage.getItem("public-access-user-preferences") || "{}"),
	);

	const [prefersReducedMotion, setPrefersReducedMotion] = useState(
		savedPreferences.prefersReducedMotion ?? osPrefersReducedMotion,
	);
	const [prefersImmediateDice, setPrefersImmediateDice] = useState(
		savedPreferences.prefersImmediateDice,
	);
	const [theme, setTheme] = useState<ThemeOptions>(
		savedPreferences.theme,
	);
	const [soundsOn, setSoundsOn] = useState<boolean>(savedPreferences.soundsOn)

	document.documentElement.setAttribute("data-theme", theme);
	if (prefersReducedMotion) {
		document.documentElement.setAttribute("data-reduce-motion", "true");
	}
	
	const saveMotionPreference = (prefersReducedMotion: boolean) => {
		setPrefersReducedMotion(prefersReducedMotion);
		if (prefersReducedMotion) {
		document.documentElement.setAttribute("data-reduce-motion", "true");
		} else {
		document.documentElement.removeAttribute("data-reduce-motion")
		}
		localStorage.setItem(
			"public-access-user-preferences",
			JSON.stringify({ theme, prefersReducedMotion, prefersImmediateDice, soundsOn }),
		);
	};
	const saveImmediateDicePreference = (prefersImmediateDice: boolean) => {
		setPrefersImmediateDice(prefersImmediateDice);
		localStorage.setItem(
			"public-access-user-preferences",
			JSON.stringify({ theme, prefersReducedMotion, prefersImmediateDice, soundsOn }),
		);
	};
	const saveTheme = (theme: ThemeOptions) => {
		setTheme(theme);
		document.documentElement.setAttribute("data-theme", theme);
		localStorage.setItem(
			"public-access-user-preferences",
			JSON.stringify({ theme, prefersReducedMotion, prefersImmediateDice, soundsOn }),
		);
	};
	const saveSoundPreferences = (soundOn: boolean) => {
		console.log(`input is: ${soundOn}`)
		setSoundsOn(soundOn);
		localStorage.setItem(
			"public-access-user-preferences",
			JSON.stringify({ theme, prefersReducedMotion, prefersImmediateDice, soundOn }),
		);
	}

	// Context value
	const value: PreferencesContextValue = {
		prefersReducedMotion,
		prefersImmediateDice,
		saveMotionPreference,
		saveImmediateDicePreference,
		theme,
		saveTheme,
		soundsOn, 
		saveSoundPreferences
	};

	return (
		<PreferencesContext.Provider value={value}>
			{children}
		</PreferencesContext.Provider>
	);
};

/**
 * Custom hook to access preferences context
 */
export const usePreferences = (): PreferencesContextValue => {
	const context = useContext(PreferencesContext);

	if (!context) {
		throw new Error("usePreferences must be used within a PreferencesProvider");
	}

	return context;
};
