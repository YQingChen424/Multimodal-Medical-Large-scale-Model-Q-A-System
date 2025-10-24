import { createClient } from 'redis';
import { logger } from '../utils/logger';

let redisClient: ReturnType<typeof createClient> | null = null;

export async function connectRedis(): Promise<void> {
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    
    redisClient = createClient({
      url: redisUrl,
      retry_strategy: (options) => {
        if (options.error && options.error.code === 'ECONNREFUSED') {
          logger.error('Redis服务器连接被拒绝');
          return new Error('Redis服务器连接被拒绝');
        }
        if (options.total_retry_time > 1000 * 60 * 60) {
          logger.error('Redis重试时间超过1小时');
          return new Error('Redis重试时间超过1小时');
        }
        if (options.attempt > 10) {
          logger.error('Redis重试次数超过10次');
          return undefined;
        }
        return Math.min(options.attempt * 100, 3000);
      }
    });

    redisClient.on('error', (error) => {
      logger.error('Redis客户端错误:', error);
    });

    redisClient.on('connect', () => {
      logger.info('✅ Redis连接成功');
    });

    redisClient.on('ready', () => {
      logger.info('Redis客户端准备就绪');
    });

    redisClient.on('end', () => {
      logger.warn('Redis连接结束');
    });

    await redisClient.connect();
    
  } catch (error) {
    logger.error('Redis连接失败:', error);
    throw error;
  }
}

export function getRedisClient() {
  if (!redisClient) {
    throw new Error('Redis客户端未初始化');
  }
  return redisClient;
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit();
      logger.info('Redis连接已关闭');
    } catch (error) {
      logger.error('关闭Redis连接时出错:', error);
      throw error;
    }
  }
}
