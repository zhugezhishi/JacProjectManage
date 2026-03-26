// pages/detail/index.js
Page({
  data: {
    projectType: '加载中...',
    updateTime: '2026-03-04 16:45',
    projectDetails: [],
    stats: {
      totalProjects: 0,
      avgCycle: 0,
      onTimeRate: 0
    }
  },
  
  onLoad(options) {
    console.log('详情页加载，接收参数:', options);
    
    // 获取项目类型参数
    let projectType = options.projectType || '基本型C';
    
    // URL解码
    try {
      projectType = decodeURIComponent(projectType);
    } catch (e) {
      console.log('参数解码失败，使用原始值:', e);
    }
    
    console.log('项目类型:', projectType);
    
    this.setData({
      projectType: projectType
    });
    
    // 设置页面标题
    tt.setNavigationBarTitle({
      title: projectType + '项目详情'
    });
    
    // 加载数据
    this.loadProjectData(projectType);
  },
  
  // 加载项目数据
  loadProjectData(projectType) {
    console.log('开始加载项目数据，类型:', projectType);
    
    // 获取模拟数据
    const projectData = this.getMockProjectData('基本型C');
    
    console.log('获取到的项目数据:', projectData);
    console.log('数据条数:', projectData.length);
    
    // 计算统计
    const stats = this.calculateStats(projectData);
    
    console.log('计算统计信息:', stats);
    
    // 更新数据
    this.setData({
      projectDetails: projectData,
      stats: stats,
      updateTime: this.formatTime(new Date())
    });
    
    console.log('页面数据更新完成');
  },
  
  // 获取模拟数据
  getMockProjectData(projectType) {
    // 所有项目数据
    const allProjects = [
      // 基本型C
      { designNo: 'LEF22', productLine: '帅铃', productName: '帅铃H37', projectType: '基本型C', approvalTime: '2024-01-15', status: 'completed', statusText: '已完成', devCycle: 250 },
      { designNo: 'B3FA0', productLine: '骏铃', productName: '骏铃HA6', projectType: '基本型C', approvalTime: '2024-02-20', status: 'completed', statusText: '已完成', devCycle: 245 },
      { designNo: 'LBX06', productLine: '新能源', productName: '帅铃ES6',projectType: '基本型C', approvalTime: '2025-03-10', status: 'inProgress', statusText: '进行中', devCycle: 200 },
      { designNo: 'B5X45', productLine: '集团', productName: '帅铃EV5', projectType: '基本型C', approvalTime: '2025-04-15', status: 'completed', statusText: '已完成', devCycle: 195 },
      { designNo: 'W6X0Z', productLine: '专用车', productName: '恺达EX5', projectType: '基本型C', approvalTime: '2026-01-10', status: 'planned', statusText: '计划中', devCycle: 180 },
      
      // 变形Ⅰ
      { designNo: 'VAR-2024-101', productLine: '智能穿戴', productName: '手表变体Ⅰ', projectType: '变形Ⅰ', approvalTime: '2024-02-10', status: 'completed', statusText: '已完成', devCycle: 251 },
      { designNo: 'VAR-2024-102', productLine: '智能家居', productName: '音箱变体Ⅰ', projectType: '变形Ⅰ', approvalTime: '2024-03-15', status: 'completed', statusText: '已完成', devCycle: 242 },
      { designNo: 'VAR-2025-103', productLine: '智能手机', productName: '手机变体Ⅰ', projectType: '变形Ⅰ', approvalTime: '2025-04-20', status: 'inProgress', statusText: '进行中', devCycle: 201 },
      { designNo: 'VAR-2026-104', productLine: '平板电脑', productName: '平板变体Ⅰ', projectType: '变形Ⅰ', approvalTime: '2026-02-15', status: 'planned', statusText: '计划中', devCycle: 181 },
      
      // 变形Ⅱ
      { designNo: 'VAR-2024-201', productLine: '智能穿戴', productName: '手表变体Ⅱ', projectType: '变形Ⅱ', approvalTime: '2024-03-05', status: 'completed', statusText: '已完成', devCycle: 252 },
      { designNo: 'VAR-2025-202', productLine: '智能家居', productName: '音箱变体Ⅱ', projectType: '变形Ⅱ', approvalTime: '2025-05-10', status: 'completed', statusText: '已完成', devCycle: 202 },
      { designNo: 'VAR-2026-203', productLine: '智能手机', productName: '手机变体Ⅱ', projectType: '变形Ⅱ', approvalTime: '2026-03-05', status: 'planned', statusText: '计划中', devCycle: 182 },
      
      // 变动
      { designNo: 'MOD-2024-301', productLine: '智能穿戴', productName: '手表变动版', projectType: '变动', approvalTime: '2024-04-10', status: 'completed', statusText: '已完成', devCycle: 253 },
      { designNo: 'MOD-2025-302', productLine: '智能家居', productName: '音箱变动版', projectType: '变动', approvalTime: '2025-06-15', status: 'inProgress', statusText: '进行中', devCycle: 203 },
      { designNo: 'MOD-2026-303', productLine: '汽车电子', productName: '车机变动版', projectType: '变动', approvalTime: '2026-04-20', status: 'planned', statusText: '计划中', devCycle: 183 }
    ];
    
    // 根据项目类型筛选
    const filtered = allProjects.filter(item => item.projectType === projectType);
    
    // 如果没有找到数据，返回测试数据
    if (filtered.length === 0) {
      console.log('未找到对应项目类型，返回测试数据');
      return [
        { designNo: 'TEST-001', productLine: '测试线', productName: '测试产品A', projectType: projectType, approvalTime: '2024-01-01', status: 'completed', statusText: '已完成', devCycle: 200 },
        { designNo: 'TEST-002', productLine: '测试线', productName: '测试产品B', projectType: projectType, approvalTime: '2024-02-01', status: 'inProgress', statusText: '进行中', devCycle: 150 },
        { designNo: 'TEST-003', productLine: '测试线', productName: '测试产品C', projectType: projectType, approvalTime: '2024-03-01', status: 'planned', statusText: '计划中', devCycle: 180 }
      ];
    }
    
    return filtered;
  },
  
  // 计算统计信息
  calculateStats(projects) {
    if (!projects || projects.length === 0) {
      return { totalProjects: 0, avgCycle: 0, onTimeRate: 0 };
    }
    
    const totalProjects = projects.length;
    
    // 计算平均开发周期
    let totalCycle = 0;
    for (let i = 0; i < projects.length; i++) {
      totalCycle += projects[i].devCycle;
    }
    const avgCycle = Math.round(totalCycle / totalProjects);
    
    // 计算按时完成率
    const completedCount = projects.filter(p => p.status === 'completed').length;
    const onTimeRate = Math.round((completedCount / totalProjects) * 100);
    
    return {
      totalProjects: totalProjects,
      avgCycle: avgCycle,
      onTimeRate: onTimeRate
    };
  },
  
  // 格式化时间
  formatTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },
  
  // 返回上一页
  goBack() {
    tt.navigateBack();
  },
  
  onShow() {
    console.log('详情页显示，当前数据:');
    console.log('projectType:', this.data.projectType);
    console.log('projectDetails:', this.data.projectDetails);
    console.log('数据长度:', this.data.projectDetails.length);
    
    // 如果没有数据，手动设置测试数据
    if (this.data.projectDetails.length === 0) {
      console.log('手动设置测试数据');
      const testData = [
        { designNo: 'TEST-001', productLine: '测试线1', productName: '测试产品1', projectType: this.data.projectType, approvalTime: '2024-01-01', status: 'completed', statusText: '已完成', devCycle: 200 },
        { designNo: 'TEST-002', productLine: '测试线2', productName: '测试产品2', projectType: this.data.projectType, approvalTime: '2024-02-01', status: 'inProgress', statusText: '进行中', devCycle: 150 },
        { designNo: 'TEST-003', productLine: '测试线3', productName: '测试产品3', projectType: this.data.projectType, approvalTime: '2024-03-01', status: 'planned', statusText: '计划中', devCycle: 180 },
        { designNo: 'TEST-004', productLine: '测试线4', productName: '测试产品4', projectType: this.data.projectType, approvalTime: '2024-04-01', status: 'completed', statusText: '已完成', devCycle: 220 },
        { designNo: 'TEST-005', productLine: '测试线5', productName: '测试产品5', projectType: this.data.projectType, approvalTime: '2024-05-01', status: 'completed', statusText: '已完成', devCycle: 190 }
      ];
      
      this.setData({
        projectDetails: testData,
        stats: {
          totalProjects: 5,
          avgCycle: 188,
          onTimeRate: 60
        }
      });
    }
  }
});