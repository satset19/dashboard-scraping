import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI ||
        'mongodb+srv://laksonosatriyo_db_user:VXm0Cy3ngGGNdnMd@cluster0.wvynexg.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
    ),
  ],
})
export class DatabaseModule {}
