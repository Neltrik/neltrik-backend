export abstract class Sha256HasherProvider {
    public abstract hash(value: string): string;
}
