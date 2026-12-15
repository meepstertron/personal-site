import {type ReactNode, useState} from "react";
import {LucideX, Minus, PictureInPicture2} from "lucide-react";

interface WindowProps {
    id: string;
    children: ReactNode;
    width1: number;
    height1: number;
    title: string;
    icon?: string;
    raiseToTop: (id: string) => void;
    close: (id: string) => void;
    initPosition: {x: number; y: number};
}

export default function Window({ id, children, width1, height1, title, icon, raiseToTop, close, initPosition }: WindowProps) {
    const [width, setWidth] = useState(width1)
    const [height, setHeight] = useState(height1)
    const [position, setPosition] = useState({ x: initPosition.x, y: initPosition.y });
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    function handleMouseDownOnWindow(event: React.MouseEvent<HTMLDivElement>) {
        const divElement = event.currentTarget;
        if (!divElement.parentElement) {
            return;
        }
        raiseToTop(id)
    }

    function handleMouseDown(event) {
        if (event.button !== 0) return;

        setIsDragging(true);
        setDragOffset({ x: event.clientX-position.x, y: event.clientY-position.y });
        console.log("drag");

        (event.target as HTMLElement).setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event) {
        if (!isDragging) {
            return;
        }

        setPosition({ x: event.clientX-dragOffset.x, y: event.clientY-dragOffset.y });
    }

    function handleMouseUp(event) {
        if (!isDragging) {
            return;
        }

        setIsDragging(false);

        if (position.x > window.innerWidth) {
            setPosition({x:window.innerWidth-width, y:position.y});
        }

        if (position.y > window.innerHeight) {
            setPosition({x:position.x, y:window.innerHeight-height});
        }

        try {
            (event.target as HTMLElement).releasePointerCapture(event.pointerId);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <>
            <div className="outline-2 rounded outline-[#E0E0E0] bg-white absolute flex flex-col pointer-events-auto" style={{ width: width, height: height, left: position.x+"px", top: position.y+"px" }} onMouseDown={handleMouseDownOnWindow}>
                <div className="w-full h-5 shrink-0 outline-2 outline-[#E0E0E0] bg-white rounded flex flex-row items-center justify-between" onMouseDown={handleMouseDown} onPointerUp={handleMouseUp} onPointerMove={handlePointerMove}>
                    <div className="flex flex-row gap-1 text-xs items-center pointer-events-none  px-1">
                        <img src={icon} alt="" width="16" height="16" />
                        <span>{title}</span>
                    </div>

                    <div className="flex flex-row gap-1 text-xs items-center">
                        <Minus width={18} className="hidden"/>
                        <PictureInPicture2 width={18} className="hidden"/>
                        <button onClick={() =>{
                            close(id)
                        }}><LucideX width={18}/></button>
                    </div>

                </div>
                <div className="w-full flex-1 min-h-0 p-2">
                    {children}
                </div>
            </div>
        </>
    )
}