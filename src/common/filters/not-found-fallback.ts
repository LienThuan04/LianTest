import {
  Injectable,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import type { Express, Request, Response } from 'express';
import { AllExceptionsFilter } from '@/common/filters/all-exceptions.filter';

/**
 * Nest 12 chỉ gắn handler 404 cho URL dưới global prefix và các route đã
 * `exclude`; URL ngoài phạm vi đó rơi xuống trang "Cannot GET" mặc định của
 * Express. Handler cuối cùng này chuyển mọi URL không khớp vào
 * `AllExceptionsFilter` để trình duyệt nhận trang 404 và API nhận JSON.
 * Đăng ký ở `onApplicationBootstrap` nên luôn nằm SAU mọi route.
 */
@Injectable()
export class NotFoundFallback implements OnApplicationBootstrap {
  constructor(
    private readonly adapterHost: HttpAdapterHost,
    private readonly configService: ConfigService,
  ) {}

  onApplicationBootstrap(): void {
    const filter = new AllExceptionsFilter(this.configService);
    const app = this.adapterHost.httpAdapter.getInstance<Express>();
    app.use((req: Request, res: Response) => {
      filter.catch(
        new NotFoundException(`Cannot ${req.method} ${req.originalUrl}`),
        new ExecutionContextHost([req, res]),
      );
    });
  }
}
