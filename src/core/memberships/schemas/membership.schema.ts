import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MembershipDocument = HydratedDocument<Membership>;

@Schema({ timestamps: true })
export class Membership {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Community', required: true })
  communityId: Types.ObjectId;

  @Prop({ enum: ['admin', 'member'], default: 'member' })
  role: 'admin' | 'member';
}

export const MembershipSchema = SchemaFactory.createForClass(Membership);

// Compound unique index preventing duplicate memberships
MembershipSchema.index({ userId: 1, communityId: 1 }, { unique: true });
