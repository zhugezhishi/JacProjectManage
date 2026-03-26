// pages/detail/detail.js
const app = getApp();

Page({
  data: {
    projectDetail: null,
    isLoading: true,
    showFullDescription: false
  },

  onLoad(options) {
    console.log('详情页参数:', options);
    if (options.id) {
      this.loadProjectDetail(options.id);
    } else {
      tt.showToast({
        title: '缺少项目ID',
        icon: 'none'
      });
      setTimeout(() => {
        tt.navigateBack();
      }, 1500);
    }
  },

  async loadProjectDetail(projectId) {
    this.setData({ isLoading: true });
    
    try {
      const token = await app.getAccessToken();
      const url = `${app.globalData.baseUrl}/bitable/v1/apps/${app.globalData.appToken}/tables/${app.globalData.tableId}/records/${projectId}`;
      
      tt.request({
        url: url,
        method: 'GET',
        header: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        success: (res) => {
          console.log('详情数据:', res);
          if (res.data.code === 0) {
            const detail = this.formatDetailData(res.data.data.record);
            this.setData({
              projectDetail: detail,
              isLoading: false
            });
          } else {
            throw new Error(res.data.msg || '获取详情失败');
          }
        },
        fail: (err) => {
          console.error('获取详情失败:', err);
          tt.showToast({
            title: '获取详情失败，请检查网络',
            icon: 'none'
          });
          this.setData({ isLoading: false });
        }
      });
    } catch (error) {
      console.error('获取详情异常:', error);
      tt.showToast({
        title: '获取详情异常',
        icon: 'none'
      });
      this.setData({ isLoading: false });
    }
  },

  formatDetailData(record) {
    const fields = record.fields || {};
    const allFields = [
      { label: '规划产品名称', value: fields['规划产品名称'] || '-' },
      { label: '产品线', value: fields['产品线'] || '-' },
      { label: '项目归属', value: fields['项目归属'] || '-' },
      { label: '排序', value: fields['排序'] || '-' },
      { label: '变动类型', value: fields['变动类型'] || '-' },
      { label: '类别', value: fields['类别'] || '-' },
      { label: '平台', value: fields['平台'] || '-' },
      { label: '动力简称', value: fields['动力简称'] || '-' },
      { label: '变速型式', value: fields['变速型式'] || '-' },
      { label: '应用场景', value: fields['应用场景'] || '-' },
      { label: '预计年销量/台', value: fields['预计年销量/台'] || '0' },
      { label: '品牌品系', value: fields['品牌品系'] || '-' },
      { label: '轴距', value: fields['轴距'] || '-' },
      { label: '项目负责人', value: fields['项目负责人'] || '-' },
      { label: '联系电话', value: fields['联系电话'] || '-' },
      { label: '邮箱', value: fields['邮箱'] || '-' },
      { label: '项目开始时间', value: fields['项目开始时间'] || '-' },
      { label: '预计完成时间', value: fields['预计完成时间'] || '-' },
      { label: '当前进度', value: fields['当前进度'] || '-' },
      { label: '风险等级', value: fields['风险等级'] || '-' },
      { label: '备注说明', value: fields['备注说明'] || '无' }
    ];

    // 分组显示
    return {
      id: record.record_id || record.id,
      basicInfo: allFields.slice(0, 10), // 基础信息
      progressInfo: allFields.slice(10, 15), // 进度信息
      contactInfo: allFields.slice(15, 18), // 联系信息
      otherInfo: allFields.slice(18) // 其他信息
    };
  },

  // 返回上一页
  goBack() {
    tt.navigateBack();
  },

  // 分享项目
  onShareAppMessage() {
    const project = this.data.projectDetail;
    if (project) {
      const projectName = project.basicInfo[0]?.value || '江淮汽车项目';
      return {
        title: `${projectName} - 项目详情`,
        path: `/pages/detail/detail?id=${project.id}`,
        imageUrl: '/images/share.png'
      };
    }
    return {
      title: '江淮汽车项目管理',
      path: '/pages/index/index'
    };
  },

  // 切换描述展开/收起
  toggleDescription() {
    this.setData({
      showFullDescription: !this.data.showFullDescription
    });
  },

  // 复制信息
  copyInfo(e) {
    const text = e.currentTarget.dataset.text;
    if (text && text !== '-') {
      tt.setClipboardData({
        data: text,
        success: () => {
          tt.showToast({
            title: '已复制到剪贴板',
            icon: 'success'
          });
        }
      });
    }
  },

  // 拨打电话
  makeCall(e) {
    const phone = e.currentTarget.dataset.phone;
    if (phone && phone !== '-') {
      tt.makePhoneCall({
        phoneNumber: phone
      });
    }
  },

  // 发送邮件
  sendEmail(e) {
    const email = e.currentTarget.dataset.email;
    if (email && email !== '-') {
      tt.navigateTo({
        url: `mailto:${email}`
      });
    }
  }
});