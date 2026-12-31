import Terminal, {getFile} from "../../terminal.ts";
import {useState} from "react";

export default function ImageViewerWindow(terminalClass: Terminal, path: string) {
    let currentImage: string | undefined;

    try {
        const file = getFile(terminalClass.fs, path);
        currentImage = JSON.parse(file?.content ?? "{}").image;
    } catch {
        currentImage = undefined;
    }

    return currentImage
        ? <img src={currentImage} alt="" />
        : <p>Couldn't open image :(</p>;
}