import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Ticket {
  @Field()
  id!: string;

  @Field()
  eventId!: string;

  @Field(() => Int)
  seat!: number;

  @Field()
  status!: string;

  @Field(() => String, { nullable: true })
  userId!: string | null;
}
