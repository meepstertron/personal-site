interface VFile {
    name: string;
    content?: string; // NOT VALID IF FOLDER
    type: "folder" | "file" | "link";
    children?: VFile[];
}

export function getFile(fs: VFile, path: string) {
    let splitPath = path.split("/");
    let currentFile = fs;
    for (let i = 0; i < splitPath.length; i++) {
        if (splitPath[i] === "") continue;
        if (currentFile.type !== "folder") return null;
        let next = currentFile.children?.find(f => f.name === splitPath[i]);
        if (!next) return null;
        currentFile = next;
    }
    return currentFile;
}

export function makeFile(fs: VFile, path: string, content: string, type: "folder" | "file" ) {
    const parts = path.split("/").filter(Boolean);
    if (parts.length === 0) return false;

    let current: VFile = fs;

    // Traverse parent directories
    for (let i = 0; i < parts.length - 1; i++) {
        if (current.type !== "folder") return false;
        current.children ??= [];

        let next = current.children.find((f) => f.name === parts[i]);
        if (!next) {
            next = {
                name: parts[i],
                type: "folder",
                children: [],
            };
            current.children.push(next);
        } else if (next.type !== "folder") {
            // A file is blocking the folder path
            return false;
        }

        current = next;
    }

    if (current.type !== "folder") return false;
    current.children ??= [];

    const targetName = parts[parts.length - 1];
    const existing = current.children.find((f) => f.name === targetName);
    if (existing) return false;

    const newNode: VFile =
        type === "folder"
            ? { name: targetName, type: "folder", children: [] }
            : { name: targetName, type: "file", content };

    current.children.push(newNode);
    return true;
}

export default class Terminal {
    fs: VFile = {
        name: "",
        type: "folder",
        children: [
        ]
    };
    pwd: string = "/";
    history: string[] = [
        "▄▖▗        ▌▄▖▄▖\n",
        "▚ ▜▘▛▘▀▌▛▌▛▌▌▌▚ \n",
        "▄▌▐▖▌ █▌▌▌▙▌▙▌▄▌\n",
        "v1.0.0-web\n",
        "                "
    ];
    user: string = "guest";
    hostname: string = "strandos";

    constructor() {
        this.fs.children.push({
            name: "home",
            type: "folder",
            children: [
                {
                    name: "guest",
                    type: "folder",
                    children: [
                        {
                            name: "Desktop",
                            type: "folder",
                            children: [
                                {
                                    name: "Hackclub",
                                    content: '{"redir": "https://hackclub.com","icon": "https://assets.hackclub.com/icon-rounded.svg"}',
                                    type: "link"
                                },
                                {
                                    name: "Github",
                                    content: '{"redir": "https://github.com/meepstertron","icon": "https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/github/default.svg"}',
                                    type: "link"
                                }
                            ]
                        }
                    ]
                }
            ]
        })

        this.fs.children.push({
            name: "etc",
            type: "folder",
            children: [
                {
                    name: "hostname",
                    type: "file",
                    content: "strandos"
                }
            ]
        })

        this.pwd = "/home/guest";

        this.hostname = getFile(this.fs, "/etc/hostname")?.content ?? "unknown";
    }

    getHistory() {
        return this.history;
    }

    execute(command: string) {

        this.history.push("$ "+command);
        this.history.push("");

        let args = command.split(" ");

        switch (args[0]) {
            case "cd": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const dir = getFile(this.fs, normalized);
                if (!dir || dir.type !== "folder") {
                    this.history.push(`cd: ${path}: No such file or directory`);
                    return;
                }
                this.pwd = normalized;

                break;
            }
            case "clear":
                this.history = [];
                break;
            case "ls":
                {
                let dir = getFile(this.fs, this.pwd);
                if (dir?.type === "folder") {
                    this.history.push((dir.children ?? []).map(f => f.name).join(" "));
                } else {
                    this.history.push(`ls: cannot access '${this.pwd}'`);
                }
                return; }

            case "cat": {
                let file = getFile(this.fs, args[1]);
                if (file?.type === "file") {
                    this.history.push(file.content ?? "");
                } else {
                    this.history.push(`cat: ${args[1]}: No such file or directory`);
                    return;
                }
                return;
            }

            case "mkdir": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const parts = normalized.split("/");

                for (let i = 0; i < parts.length; i++) {
                    const current = parts.slice(0, i + 1).join("/") || "/";
                    const dir = getFile(this.fs, current);
                    if (!dir) {
                        makeFile(this.fs, current, "", "folder");
                    } else if (dir.type !== "folder") {
                        this.history.push(`mkdir: ${normalized}: File exists`);
                    }

                }





                return;
            }

            default:
                this.history.push(`command not found: ${args[0]}`);

        }


    }
}