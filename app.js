// App({
//   globalData: {
//     // 飞书应用配置（实际项目中应从安全存储获取）
//     appConfig: {
//       appId: "cli_a917ef5096b9dbcb",
//       appSecret: "tm35HzWYNQKadfgpiBuN8eCzYwg2YaPX"
//     },
//     // 多维表格配置
//     baseConfig: {
//       appToken: "Q2zjbqKYsaHqOGskudycQXuwnTf", // 内置的多维表格token
//       tableId: "tblsGLoq9tGUQeto" // 默认表格ID
//     },
//     accessToken: "",
//     tokenExpireTime: 0
//   },

// app.js - 根据实际在线表格调整
App({
  globalData: {
    // 飞书应用凭证 - 需要替换为实际值
    appId: 'cli_a917ef5096b9dbcb',
    appSecret: 'tm35HzWYNQKadfgpiBuN8eCzYwg2YaPX',
    
    // 多维表格信息 - 需要替换为实际值
    appToken: 'Q2zjbqKYsaHqOGskudycQXuwnTf',
    tableId: 'tblsGLoq9tGUQeto',
    
    // 访问令牌
    accessToken: '',
    tokenExpireTime: 0,
    
    // 筛选数据
    filterData: {
      产品线: '全部',
      项目归属: '全部',
      变动类型: '全部',
      类别: '全部',
      平台: '全部',
      动力简称: '全部',
      变速型式: '全部',
      应用场景: '全部'
    }
  },

  onLaunch() {
    console.log('项目管理小程序启动');
  },

  // 获取访问令牌
  getAccessToken(callback) {
    const that = this;
    const now = Date.now();
    
    // 检查token是否过期
    if (that.globalData.accessToken && that.globalData.tokenExpireTime > now + 300000) {
      console.log('使用缓存的token');
      if (callback) callback(that.globalData.accessToken);
      return;
    }

    tt.request({
      url: 'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal',
      method: 'POST',
      header: {
        'Content-Type': 'application/json'
      },
      data: {
        app_id: that.globalData.appId,
        app_secret: that.globalData.appSecret
      },
      success: function(res) {
        if (res.data && res.data.code === 0 && res.data.tenant_access_token) {
          that.globalData.accessToken = res.data.tenant_access_token;
          that.globalData.tokenExpireTime = now + res.data.expire * 1000;
          console.log('token获取成功');
          
          if (callback) callback(that.globalData.accessToken);
        } else {
          console.error('获取token失败:', res.data);
          tt.showToast({
            title: '认证失败: ' + (res.data?.msg || '未知错误'),
            icon: 'none',
            duration: 3000
          });
        }
      },
      fail: function(err) {
        console.error('请求token失败:', err);
        tt.showToast({
          title: '网络请求失败',
          icon: 'none'
        });
      }
    });
  },

  // 读取表格数据（使用回调，不排序）
  readTableData(filterParams, pageToken, callback) {
    const that = this;
    
    that.getAccessToken(function(token) {
      if (!token) {
        if (callback) callback('获取token失败', null);
        return;
      }
      
      // 构建请求URL
      const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${that.globalData.appToken}/tables/${that.globalData.tableId}/records`;
      
      // 构建查询参数
      const data = {
        page_size: 100
      };
      
      // 添加分页token
      if (pageToken) {
        data.page_token = pageToken;
      }
      
      // 构建筛选条件
      const filterStr = that.buildFilterCondition(filterParams);
      if (filterStr) {
        data.filter = filterStr;
      }
      
      console.log('请求参数:', data);
      
      tt.request({
        url: url,
        method: 'GET',
        header: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        data: data,
        success: function(res) {
          console.log('API响应:', res);
          if (res.data && res.data.code === 0) {
            if (callback) {
              callback(null, res.data.data);
            }
          } else {
            console.error('API返回错误:', res.data);
            if (callback) {
              callback(res.data || { code: -1, msg: '未知错误' }, null);
            }
          }
        },
        fail: function(err) {
          console.error('网络请求失败:', err);
          if (callback) {
            callback(err, null);
          }
        }
      });
    });
  },

  // 构建筛选条件（使用实际的表格字段名）
  buildFilterCondition(params) {
    if (!params) return '';
    
    const conditions = [];
    
    // 产品线筛选
    if (params.产品线 && params.产品线 !== '全部') {
      conditions.push(`CurrentValue.[产品线]="${params.产品线}"`);
    }
    
    // 项目归属筛选
    if (params.项目归属 && params.项目归属 !== '全部') {
      conditions.push(`CurrentValue.[项目归属]="${params.项目归属}"`);
    }
    
    // 变动类型筛选
    if (params.变动类型 && params.变动类型 !== '全部') {
      conditions.push(`CurrentValue.[变动类型]="${params.变动类型}"`);
    }
    
    // 类别筛选
    if (params.类别 && params.类别 !== '全部') {
      conditions.push(`CurrentValue.[类别]="${params.类别}"`);
    }
    
    // 平台筛选
    if (params.平台 && params.平台 !== '全部') {
      conditions.push(`CurrentValue.[平台]="${params.平台}"`);
    }
    
    // 动力简称筛选
    if (params.动力简称 && params.动力简称 !== '全部') {
      conditions.push(`CurrentValue.[动力简称]="${params.动力简称}"`);
    }
    
    // 变速型式筛选
    if (params.变速型式 && params.变速型式 !== '全部') {
      conditions.push(`CurrentValue.[变速型式]="${params.变速型式}"`);
    }
    
    // 应用场景筛选
    if (params.应用场景 && params.应用场景 !== '全部') {
      conditions.push(`CurrentValue.[应用场景]="${params.应用场景}"`);
    }
    
    // 搜索条件
    if (params.searchText) {
      conditions.push(`CurrentValue.[规划产品名称]~"${params.searchText}"`);
    }
    
    return conditions.length > 0 ? conditions.join('&&') : '';
  },

  // 更新筛选条件
  updateFilter(filterType, value) {
    this.globalData.filterData[filterType] = value;
    return this.globalData.filterData;
  },

  // 重置筛选条件
  resetFilters() {
    const filters = ['产品线', '项目归属', '变动类型', '类别', '平台', '动力简称', '变速型式', '应用场景'];
    filters.forEach(filter => {
      this.globalData.filterData[filter] = '全部';
    });
    return this.globalData.filterData;
  },

  // 获取单条记录详情
  getRecordDetail(recordId, callback) {
    const that = this;
    
    that.getAccessToken(function(token) {
      if (!token) {
        if (callback) callback('获取token失败', null);
        return;
      }
      
      const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${that.globalData.appToken}/tables/${that.globalData.tableId}/records/${recordId}`;
      
      tt.request({
        url: url,
        method: 'GET',
        header: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        success: function(res) {
          if (res.data && res.data.code === 0) {
            if (callback) callback(null, res.data.data.record);
          } else {
            if (callback) callback(res.data, null);
          }
        },
        fail: function(err) {
          if (callback) callback(err, null);
        }
      });
    });
  }
});