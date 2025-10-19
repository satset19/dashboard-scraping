import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserRole = 'admin' | 'user' | 'viewer';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: ['admin', 'user', 'viewer'], default: 'user' })
  role: UserRole;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Date, default: Date.now })
  lastLoginAt?: Date;

  @Prop({ default: 10 })
  jobQuota: number;

  @Prop({ default: 0 })
  jobCount: number;
}

export const UserSchema = SchemaFactory.createForClass(User);
