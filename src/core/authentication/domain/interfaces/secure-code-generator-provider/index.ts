export abstract class SecureCodeGeneratorProvider {
    abstract generate(length?: number): string;
}
