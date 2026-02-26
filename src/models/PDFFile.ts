export class FileWrapper {
    readonly id: string
    readonly file: File

    constructor(file: File) {
        this.id = crypto.randomUUID()
        this.file = file
    }

    get name() {
        return this.file.name
    }
}