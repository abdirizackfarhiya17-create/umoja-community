import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CommunitiesModule } from './core/communities/communities.module';
import { MembershipsModule } from './core/memberships/memberships.module';
import { UsersModule } from './core/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri:
          config.get<string>('MONGODB_URI') ??
          'mongodb://localhost:27017/umoja-community',
      }),
    }),
    UsersModule,
    MembershipsModule,
    CommunitiesModule,
  ],
})
export class AppModule {}
