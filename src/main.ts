import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(new ValidationPipe
    ({
      whitelist: true, transform: true, forbidNonWhitelisted: true,
    })
  );

  const config = new DocumentBuilder()
    .setTitle('Crypto test API')
    .setDescription('RSA Encrypt/Decrypt service')
    .setVersion('1.0.0')
    .build();

    const doc = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('/api-docs',app,doc);

    await app.listen(process.env.PORT ?? 3000);
    
}
bootstrap();
