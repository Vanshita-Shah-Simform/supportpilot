import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

describe('PrismaService (integration, needs `pnpm dev:up`)', () => {
  it('connects on init, answers a query, and disconnects on close', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    const prisma = app.get(PrismaService);
    const rows = await prisma.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    expect(rows[0]?.ok).toBe(1);

    const disconnect = vi.spyOn(prisma, '$disconnect');
    await app.close();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
