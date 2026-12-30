import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service.js';

const UNIQUE_VIOLATION = { code: 'P2002' };

describe('regras garantidas pelo banco', () => {
  const prisma = new PrismaService();
  let gameId: string;

  const createUser = (username: string, email?: string) =>
    prisma.user.create({ data: { username, email } });

  const createEntry = async (username: string) => {
    const user = await createUser(username);

    return prisma.libraryEntry.create({ data: { userId: user.id, gameId, status: 'PLAYING' } });
  };

  beforeEach(async () => {
    await prisma.user.deleteMany();
    await prisma.game.deleteMany();

    const game = await prisma.game.create({ data: { igdbId: 1, slug: 'okami', name: 'Okami' } });
    gameId = game.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('regra 6: uma só jogada PLAYING por jogo e usuário', () => {
    it('recusa a segunda jogada em andamento', async () => {
      const { id: libraryEntryId } = await createEntry('ana');
      await prisma.playthrough.create({ data: { libraryEntryId, number: 1, status: 'PLAYING' } });

      await expect(
        prisma.playthrough.create({ data: { libraryEntryId, number: 2, status: 'PLAYING' } }),
      ).rejects.toMatchObject(UNIQUE_VIOLATION);
    });

    it('recusa reabrir uma jogada encerrada se já há outra em andamento', async () => {
      const { id: libraryEntryId } = await createEntry('ana');
      const first = await prisma.playthrough.create({
        data: { libraryEntryId, number: 1, status: 'COMPLETED' },
      });
      await prisma.playthrough.create({ data: { libraryEntryId, number: 2, status: 'PLAYING' } });

      await expect(
        prisma.playthrough.update({ where: { id: first.id }, data: { status: 'PLAYING' } }),
      ).rejects.toMatchObject(UNIQUE_VIOLATION);
    });

    it('aceita várias jogadas encerradas junto com uma em andamento', async () => {
      const { id: libraryEntryId } = await createEntry('ana');

      const { count } = await prisma.playthrough.createMany({
        data: [
          { libraryEntryId, number: 1, status: 'COMPLETED' },
          { libraryEntryId, number: 2, status: 'COMPLETED' },
          { libraryEntryId, number: 3, status: 'DROPPED' },
          { libraryEntryId, number: 4, status: 'PLAYING' },
        ],
      });

      expect(count).toBe(4);
    });

    it('aceita que outro usuário esteja jogando o mesmo jogo', async () => {
      const ana = await createEntry('ana');
      const bia = await createEntry('bia');

      const { count } = await prisma.playthrough.createMany({
        data: [
          { libraryEntryId: ana.id, number: 1, status: 'PLAYING' },
          { libraryEntryId: bia.id, number: 1, status: 'PLAYING' },
        ],
      });

      expect(count).toBe(2);
    });
  });

  describe('nota de 1 a 10', () => {
    it.each([1, 10, null])('aceita %s na biblioteca e na jogada', async (rating) => {
      const { id } = await createEntry('ana');

      const entry = await prisma.libraryEntry.update({
        where: { id },
        data: { rating, playthroughs: { create: { number: 1, rating } } },
        include: { playthroughs: true },
      });

      expect(entry.rating).toBe(rating);
      expect(entry.playthroughs[0]?.rating).toBe(rating);
    });

    it.each([0, 11])('recusa %s na biblioteca', async (rating) => {
      const { id } = await createEntry('ana');

      await expect(prisma.libraryEntry.update({ where: { id }, data: { rating } })).rejects.toThrow(
        'entry_rating_range',
      );
    });

    it.each([0, 11])('recusa %s na jogada', async (rating) => {
      const { id: libraryEntryId } = await createEntry('ana');

      await expect(
        prisma.playthrough.create({ data: { libraryEntryId, number: 1, rating } }),
      ).rejects.toThrow('playthrough_rating_range');
    });
  });

  it('base da regra 5: um usuário não registra o mesmo jogo duas vezes', async () => {
    const { userId } = await createEntry('ana');

    await expect(
      prisma.libraryEntry.create({ data: { userId, gameId, status: 'COMPLETED' } }),
    ).rejects.toMatchObject(UNIQUE_VIOLATION);
  });

  describe('base das regras 8 e 9: email', () => {
    it('aceita vários usuários sem email', async () => {
      await createUser('ana');
      await createUser('bia');

      expect(await prisma.user.count({ where: { email: null } })).toBe(2);
    });

    it('recusa duas contas com o mesmo email', async () => {
      await createUser('ana', 'ana@example.com');

      await expect(createUser('bia', 'ana@example.com')).rejects.toMatchObject(UNIQUE_VIOLATION);
    });
  });
});
