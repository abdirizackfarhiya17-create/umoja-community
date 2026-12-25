import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
} from '@nestjs/common';
import { Response } from 'express';
import { MongoServerError } from 'mongodb';

@Catch(MongoServerError)
export class MongoExceptionFilter implements ExceptionFilter {
  catch(exception: MongoServerError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception.code === 11000) {
      const conflict = new ConflictException(
        'Duplicate key error: record already exists',
      );
      return response.status(409).json(conflict.getResponse());
    }

    return response.status(500).json({
      statusCode: 500,
      message: 'Internal database error',
    });
  }
}
