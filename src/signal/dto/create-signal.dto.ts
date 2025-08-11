export class CreateSignalDto {
  readonly deviceId: string;
  readonly time: number;
  readonly dataLength: number;
  readonly dataVolume: number;
}