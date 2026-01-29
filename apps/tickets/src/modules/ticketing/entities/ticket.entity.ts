import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EventEntity } from './event.entity';

export enum TicketStatusEnum {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
}

@Entity({ name: 'tickets' })
@Index(['eventId', 'seat'], { unique: true })
export class TicketEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  eventId!: string;

  @ManyToOne(() => EventEntity, (e) => e.tickets, { onDelete: 'CASCADE' })
  event!: EventEntity;

  @Column({ type: 'int' })
  seat!: number;

  @Column({
    type: 'enum',
    enum: TicketStatusEnum,
    default: TicketStatusEnum.AVAILABLE,
  })
  status!: TicketStatusEnum;

  @Column({ type: 'uuid', nullable: true })
  userId!: string | null;
}
