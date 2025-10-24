# 多模态医学大模型问答系统 - 部署指南

## 系统要求

### 基础环境
- **Node.js**: 18.0+ 
- **npm**: 8.0+
- **MongoDB**: 6.0+
- **Redis**: 6.0+
- **HarmonyOS SDK**: 4.0+

### AI模型要求
- **OpenAI API Key**: 用于GPT-4模型
- **Anthropic API Key**: 用于Claude-3模型
- **网络连接**: 访问AI模型API

## 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd medical-ai-system
```

### 2. 环境配置

#### 后端配置
```bash
cd backend
cp env.example .env
```

编辑 `.env` 文件，配置以下参数：
```env
# 服务器配置
PORT=3000
NODE_ENV=production

# 数据库配置
MONGODB_URI=mongodb://localhost:27017/medical_ai
REDIS_URL=redis://localhost:6379

# JWT配置
JWT_SECRET=your_secure_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# AI模型配置
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# 文件上传配置
MAX_FILE_SIZE=50MB
UPLOAD_PATH=./uploads

# 跨域配置
CORS_ORIGIN=https://your-domain.com
```

#### 前端配置
```bash
cd web-frontend
cp .env.example .env
```

编辑 `.env` 文件：
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_TITLE=医学AI问答系统
```

### 3. 安装依赖

#### 后端依赖
```bash
cd backend
npm install
```

#### 前端依赖
```bash
cd web-frontend
npm install
```

### 4. 数据库初始化

#### 启动MongoDB
```bash
# Linux/macOS
sudo systemctl start mongod

# Windows
net start MongoDB
```

#### 启动Redis
```bash
# Linux/macOS
redis-server

# Windows
redis-server.exe
```

### 5. 启动服务

#### 开发环境
```bash
# Windows
scripts/start-dev.bat

# Linux/macOS
./scripts/start-dev.sh
```

#### 生产环境
```bash
# 构建前端
cd web-frontend
npm run build

# 启动后端
cd backend
npm run build
npm start
```

## 移动端部署

### 1. 开发环境设置
1. 安装 DevEco Studio
2. 配置 HarmonyOS SDK
3. 连接 HarmonyOS 设备或启动模拟器

### 2. 项目配置
1. 打开 DevEco Studio
2. 导入项目根目录
3. 配置 API 基础地址
4. 连接设备或模拟器

### 3. 构建和安装
1. 点击 "Build" -> "Build Hap(s)/APP(s)"
2. 选择目标设备
3. 安装生成的 HAP 文件

## 生产环境部署

### 1. 服务器配置

#### 使用 Docker (推荐)
```bash
# 构建镜像
docker build -t medical-ai-backend ./backend
docker build -t medical-ai-frontend ./web-frontend

# 运行容器
docker-compose up -d
```

#### 手动部署
```bash
# 1. 安装 PM2
npm install -g pm2

# 2. 启动后端服务
cd backend
pm2 start dist/index.js --name "medical-ai-backend"

# 3. 配置 Nginx
sudo nano /etc/nginx/sites-available/medical-ai
```

Nginx 配置示例：
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/web-frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 2. 数据库配置

#### MongoDB 集群配置
```javascript
// 配置副本集
rs.initiate({
  _id: "medical-ai-rs",
  members: [
    { _id: 0, host: "localhost:27017" },
    { _id: 1, host: "localhost:27018" },
    { _id: 2, host: "localhost:27019" }
  ]
})
```

#### Redis 集群配置
```bash
# 启动 Redis 集群
redis-cli --cluster create \
  127.0.0.1:7000 127.0.0.1:7001 127.0.0.1:7002 \
  127.0.0.1:7003 127.0.0.1:7004 127.0.0.1:7005 \
  --cluster-replicas 1
```

### 3. 监控和日志

#### 使用 PM2 监控
```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs medical-ai-backend

# 重启服务
pm2 restart medical-ai-backend
```

#### 日志配置
```bash
# 配置日志轮转
sudo nano /etc/logrotate.d/medical-ai
```

## 安全配置

### 1. HTTPS 配置
```bash
# 使用 Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 2. 防火墙配置
```bash
# 开放必要端口
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

### 3. 数据库安全
```bash
# MongoDB 认证
use admin
db.createUser({
  user: "admin",
  pwd: "secure_password",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
})
```

## 性能优化

### 1. 后端优化
- 启用 Redis 缓存
- 配置数据库连接池
- 使用 CDN 加速静态资源

### 2. 前端优化
- 启用 Gzip 压缩
- 配置浏览器缓存
- 使用 CDN 分发

### 3. 数据库优化
- 创建适当的索引
- 配置分片
- 监控查询性能

## 故障排除

### 常见问题

#### 1. 服务无法启动
```bash
# 检查端口占用
netstat -tulpn | grep :3000

# 检查日志
pm2 logs medical-ai-backend
```

#### 2. 数据库连接失败
```bash
# 检查 MongoDB 状态
sudo systemctl status mongod

# 检查连接
mongo --host localhost:27017
```

#### 3. AI 模型调用失败
- 检查 API Key 配置
- 验证网络连接
- 查看 API 配额限制

### 日志分析
```bash
# 查看错误日志
tail -f logs/error.log

# 分析访问日志
grep "ERROR" logs/app.log | tail -100
```

## 备份和恢复

### 1. 数据库备份
```bash
# MongoDB 备份
mongodump --db medical_ai --out /backup/mongodb/

# Redis 备份
redis-cli BGSAVE
```

### 2. 文件备份
```bash
# 备份上传文件
tar -czf uploads-backup.tar.gz uploads/

# 备份配置文件
cp .env .env.backup
```

### 3. 恢复流程
```bash
# 恢复 MongoDB
mongorestore --db medical_ai /backup/mongodb/medical_ai/

# 恢复文件
tar -xzf uploads-backup.tar.gz
```

## 更新和维护

### 1. 系统更新
```bash
# 更新代码
git pull origin main

# 更新依赖
npm update

# 重启服务
pm2 restart all
```

### 2. 监控指标
- CPU 使用率
- 内存使用率
- 磁盘空间
- 网络流量
- 数据库性能

### 3. 定期维护
- 清理日志文件
- 更新安全补丁
- 优化数据库
- 备份重要数据

## 联系支持

如遇到问题，请联系技术支持：
- 邮箱: support@medical-ai.com
- 文档: https://docs.medical-ai.com
- 社区: https://community.medical-ai.com
