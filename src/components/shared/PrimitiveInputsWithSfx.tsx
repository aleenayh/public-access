import { useRef, type ReactElement } from "react";
import { useButtonSfx } from "./SoundEffects";

export function ButtonWithSfx({ className, onClick, disabled = false, children }: { className?: string, onClick?: () => void, disabled?: boolean;  children: ReactElement }) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    useButtonSfx(buttonRef);
    
    return <button type="button" disabled={disabled} ref={buttonRef} className={className} onClick={onClick}>
        {children}
    </button>
}

export function SubmitButtonWithSfx({ className, children }: { className: string, children: ReactElement }) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    useButtonSfx(buttonRef);
    
    return <button type="submit" ref={buttonRef} className={className}>
        {children}
    </button>
}


export function CheckboxWithSfx({ className, onChange, defaultChecked = false, disabled= false}: { className: string, onChange: (a:unknown|undefined) => void;  defaultChecked?: boolean, disabled?:boolean}) {
    const checkboxRef = useRef<HTMLInputElement>(null);
    useButtonSfx(checkboxRef);

    return <input type="checkbox" ref={checkboxRef} className={className} onChange={onChange} defaultChecked={defaultChecked} disabled={disabled} />

}