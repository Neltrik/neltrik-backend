import { Injectable } from "@nestjs/common";
import { randomInt } from "crypto";

import { SecureCodeGeneratorProvider } from "../../../domain/interfaces";

@Injectable()
export class SecureCodeGenerator extends SecureCodeGeneratorProvider {
    public generate(length: number = 6): string {
        if (length <= 0) {
            throw new Error("Length must be greater than 0");
        }
        const min = Math.pow(10, length - 1);
        const max = Math.pow(10, length);
        return randomInt(min, max).toString();
    }
}
