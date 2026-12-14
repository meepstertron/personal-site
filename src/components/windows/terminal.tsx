import {useEffect, useRef, useState} from "react";
import Terminal from "../../terminal";

interface TerminalWindowProps {
    terminalClass: Terminal;
}

export default function TerminalWindow({ terminalClass }: TerminalWindowProps) {


    const [, setTick] = useState(0);

    const inputRef = useRef<HTMLInputElement>(null);
    const screenRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (screenRef.current) {
            screenRef.current.scrollTop = screenRef.current.scrollHeight;
        }
    });


    return (
        <>
            <div ref={screenRef} className="terminal-screen" onClick={() => {
                inputRef.current?.focus();
            }}>
                {
                    terminalClass.history.map((line, index) => (
                        <p key={index} className="terminal-line">{line}</p>
                    ))
                }
                <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!inputRef.current) return;
                    terminalClass.execute(inputRef.current.value);
                    inputRef.current.value = "";
                    setTick(t => t + 1);
                }}>
                    <p className="terminal-line">{terminalClass.user}@{terminalClass.hostname}:{terminalClass.pwd}$ <input ref={inputRef} type="text" className="terminal-line terminal-input" /></p>
                </form>

            </div>
        </>
    )
}