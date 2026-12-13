import { Injectable } from "@nestjs/common";

import { FileNotFoundError } from "../../../../domain/errors";
import { FileRepository } from "../../../../domain/interfaces";
import { DeleteFileOutput } from "./output";

@Injectable()
export class DeleteFileUseCase {
    constructor(private readonly fileRepository: FileRepository) {}

    public async execute(fileId: string): Promise<DeleteFileOutput> {
        const file = await this.fileRepository.findById(fileId);
        if (!file) {
            throw new FileNotFoundError();
        }
        file.delete();
        await this.fileRepository.update(file);
        return { id: file.id };
    }
}
