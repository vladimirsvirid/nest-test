export class ReserveTicketCommand {
  constructor(
    public readonly params: {
      eventId: string;
      seat: number;
      userId: string;
    }
  ) {}
}
