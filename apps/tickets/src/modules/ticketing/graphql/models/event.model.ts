import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Event {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  date!: string;
}
