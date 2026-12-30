import { type Health, healthSchema } from '@ggtab/shared';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Diz se a API está no ar' })
  @ApiOkResponse({ description: 'API no ar', standardSchema: healthSchema })
  check(): Health {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
