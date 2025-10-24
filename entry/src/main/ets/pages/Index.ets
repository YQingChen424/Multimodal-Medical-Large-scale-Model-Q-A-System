import router from '@ohos.router';
import { MedicalAIService } from '../services/MedicalAIService';
import { UserService } from '../services/UserService';

@Entry
@Component
struct Index {
  @State currentTab: number = 0;
  @State isLoggedIn: boolean = false;
  @State userInfo: any = null;
  
  private medicalAIService: MedicalAIService = new MedicalAIService();
  private userService: UserService = new UserService();

  aboutToAppear() {
    this.checkLoginStatus();
  }

  async checkLoginStatus() {
    try {
      const userInfo = await this.userService.getCurrentUser();
      if (userInfo) {
        this.isLoggedIn = true;
        this.userInfo = userInfo;
      }
    } catch (error) {
      console.error('检查登录状态失败:', error);
    }
  }

  build() {
    if (!this.isLoggedIn) {
      this.buildLoginPage();
    } else {
      this.buildMainPage();
    }
  }

  @Builder
  buildLoginPage() {
    Column() {
      // 应用标题和图标
      Column() {
        Text('🏥')
          .fontSize(60)
          .margin({ bottom: 16 })
        
        Text('医学AI问答系统')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1890ff')
          .margin({ bottom: 8 })
        
        Text('患者端应用')
          .fontSize(16)
          .fontColor('#666')
          .margin({ bottom: 40 })
      }
      .justifyContent(FlexAlign.Center)
      .margin({ top: 100, bottom: 60 })

      // 登录表单
      Column() {
        TextInput({ placeholder: '请输入手机号' })
          .width('100%')
          .height(50)
          .borderRadius(8)
          .backgroundColor('#f5f5f5')
          .padding({ left: 16, right: 16 })
          .margin({ bottom: 16 })

        TextInput({ placeholder: '请输入验证码' })
          .width('100%')
          .height(50)
          .borderRadius(8)
          .backgroundColor('#f5f5f5')
          .padding({ left: 16, right: 16 })
          .margin({ bottom: 24 })

        Button('登录')
          .width('100%')
          .height(50)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .backgroundColor('#1890ff')
          .borderRadius(8)
          .onClick(() => {
            this.handleLogin();
          })
      }
      .width('80%')
      .padding({ left: 20, right: 20 })

      Spacer()

      // 底部信息
      Text('医学AI问答系统 v1.0.0')
        .fontSize(12)
        .fontColor('#999')
        .margin({ bottom: 20 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#ffffff')
  }

  @Builder
  buildMainPage() {
    Column() {
      // 顶部导航栏
      Row() {
        Text('医学AI问答')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1890ff')
        
        Spacer()
        
        Button() {
          Image($r('app.media.user'))
            .width(24)
            .height(24)
        }
        .width(40)
        .height(40)
        .backgroundColor('#f0f0f0')
        .borderRadius(20)
        .onClick(() => {
          this.showUserMenu();
        })
      }
      .width('100%')
      .height(60)
      .padding({ left: 20, right: 20 })
      .backgroundColor('#ffffff')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)

      // 主要内容区域
      if (this.currentTab === 0) {
        this.buildHomeTab();
      } else if (this.currentTab === 1) {
        this.buildChatTab();
      } else if (this.currentTab === 2) {
        this.buildRecordsTab();
      } else if (this.currentTab === 3) {
        this.buildProfileTab();
      }

      // 底部导航栏
      Row() {
        this.buildTabItem(0, '首页', '🏠')
        this.buildTabItem(1, 'AI问答', '💬')
        this.buildTabItem(2, '病历', '📋')
        this.buildTabItem(3, '我的', '👤')
      }
      .width('100%')
      .height(60)
      .backgroundColor('#ffffff')
      .justifyContent(FlexAlign.SpaceEvenly)
      .alignItems(VerticalAlign.Center)
      .border({ width: { top: 1 }, color: '#f0f0f0' })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#f5f5f5')
  }

  @Builder
  buildTabItem(index: number, title: string, icon: string) {
    Column() {
      Text(icon)
        .fontSize(20)
        .margin({ bottom: 4 })
      
      Text(title)
        .fontSize(12)
        .fontColor(this.currentTab === index ? '#1890ff' : '#666')
    }
    .onClick(() => {
      this.currentTab = index;
    })
  }

  @Builder
  buildHomeTab() {
    Scroll() {
      Column() {
        // 欢迎信息
        Row() {
          Column() {
            Text(`您好，${this.userInfo?.name || '用户'}`)
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor('#333')
            
            Text('欢迎使用医学AI问答系统')
              .fontSize(14)
              .fontColor('#666')
              .margin({ top: 4 })
          }
          .alignItems(HorizontalAlign.Start)
          
          Spacer()
          
          Button() {
            Text('开始咨询')
              .fontSize(14)
              .fontColor('#ffffff')
          }
          .backgroundColor('#1890ff')
          .borderRadius(20)
          .padding({ left: 16, right: 16 })
          .onClick(() => {
            this.currentTab = 1;
          })
        }
        .width('100%')
        .padding(20)
        .backgroundColor('#ffffff')
        .borderRadius(12)
        .margin({ bottom: 20 })

        // 快速功能
        Grid() {
          GridItem() {
            this.buildQuickAction('AI问答', '💬', '#1890ff', () => {
              this.currentTab = 1;
            })
          }
          
          GridItem() {
            this.buildQuickAction('病历查看', '📋', '#52c41a', () => {
              this.currentTab = 2;
            })
          }
          
          GridItem() {
            this.buildQuickAction('健康报告', '📊', '#fa8c16', () => {
              // 跳转到健康报告页面
            })
          }
          
          GridItem() {
            this.buildQuickAction('紧急联系', '🚨', '#ff4d4f', () => {
              // 跳转到紧急联系页面
            })
          }
        }
        .columnsTemplate('1fr 1fr')
        .rowsTemplate('1fr 1fr')
        .height(200)
        .width('100%')
        .gap(12)
        .margin({ bottom: 20 })

        // 最近活动
        Column() {
          Row() {
            Text('最近活动')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor('#333')
            
            Spacer()
            
            Text('查看全部')
              .fontSize(14)
              .fontColor('#1890ff')
          }
          .width('100%')
          .margin({ bottom: 16 })

          this.buildActivityItem('AI诊断咨询', '2024-01-15 14:30', '已完成')
          this.buildActivityItem('健康检查', '2024-01-14 09:00', '进行中')
          this.buildActivityItem('药物咨询', '2024-01-13 16:45', '已完成')
        }
        .width('100%')
        .padding(20)
        .backgroundColor('#ffffff')
        .borderRadius(12)
      }
      .width('100%')
      .padding(20)
    }
    .width('100%')
    .flex(1)
  }

  @Builder
  buildQuickAction(title: string, icon: string, color: string, onClick: () => void) {
    Column() {
      Text(icon)
        .fontSize(32)
        .margin({ bottom: 8 })
      
      Text(title)
        .fontSize(14)
        .fontColor('#333')
        .textAlign(TextAlign.Center)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .justifyContent(FlexAlign.Center)
    .onClick(onClick)
  }

  @Builder
  buildActivityItem(title: string, time: string, status: string) {
    Row() {
      Column() {
        Text(title)
          .fontSize(14)
          .fontColor('#333')
          .margin({ bottom: 4 })
        
        Text(time)
          .fontSize(12)
          .fontColor('#666')
      }
      .alignItems(HorizontalAlign.Start)
      
      Spacer()
      
      Text(status)
        .fontSize(12)
        .fontColor(status === '已完成' ? '#52c41a' : '#fa8c16')
        .backgroundColor(status === '已完成' ? '#f6ffed' : '#fff7e6')
        .padding({ left: 8, right: 8, top: 4, bottom: 4 })
        .borderRadius(4)
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .border({ width: { bottom: 1 }, color: '#f0f0f0' })
  }

  @Builder
  buildChatTab() {
    Column() {
      Text('AI问答功能开发中...')
        .fontSize(16)
        .fontColor('#666')
        .margin({ top: 100 })
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }

  @Builder
  buildRecordsTab() {
    Column() {
      Text('病历管理功能开发中...')
        .fontSize(16)
        .fontColor('#666')
        .margin({ top: 100 })
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }

  @Builder
  buildProfileTab() {
    Column() {
      Text('个人中心功能开发中...')
        .fontSize(16)
        .fontColor('#666')
        .margin({ top: 100 })
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }

  async handleLogin() {
    try {
      // 模拟登录
      this.isLoggedIn = true;
      this.userInfo = {
        name: '张三',
        phone: '13800138000'
      };
    } catch (error) {
      console.error('登录失败:', error);
    }
  }

  showUserMenu() {
    // 显示用户菜单
    console.log('显示用户菜单');
  }
}