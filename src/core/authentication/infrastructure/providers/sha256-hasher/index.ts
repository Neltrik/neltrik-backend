import { Injectable } from "@nestjs/common";
import { createHash } from "crypto";

import { Sha256HasherProvider } from "../../../domain/interfaces";

@Injectable()
export class Sha256Hasher extends Sha256HasherProvider {
    public hash(value: string): string {
        return createHash("sha256").update(value).digest("hex");
    }
}
