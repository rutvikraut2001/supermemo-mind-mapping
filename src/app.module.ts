import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CardModule } from './card/card.module';
import { Sm2Module } from './sm2/sm2.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from 'src/auth/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    UserModule,
    CardModule,
    Sm2Module,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
