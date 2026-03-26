// pages/detail/index.js
Page({
  data: {
    productData: {},
    productIndex: 0,
    productList: []
  },
  
  onLoad(options) {
    console.log('详情页接收参数:', options);
    
    // 获取产品索引
    const productIndex = parseInt(options.index) || 0;
    
    // 加载产品数据
    this.loadProductData(productIndex);
    
    // 设置页面标题
    tt.setNavigationBarTitle({
      title: '产品详情'
    });
  },
  
  // 加载产品数据
  loadProductData(index) {
    console.log('加载产品数据，索引:', index);
    
    // 模拟数据 - 根据图片中的表格数据
    const productList = this.getMockProductList();
    
    // 获取指定索引的产品数据，如果超出范围则使用第一条
    const productData = productList[index] || productList[0] || {};
    
    console.log('产品数据:', productData);
    
    this.setData({
      productData: productData,
      productIndex: index,
      productList: productList
    });
  },
  
  // 获取模拟产品数据
  getMockProductList() {
    return [
      {
        designNo: 'LD3CB/LD3...',
        is12Plan: '',
        productLine: '1.帅铃',
        productName: '帅铃S3+2...',
        projectStatus: '已量产',
        projectType: '变型I',
        startDate: '2023/11/01',
        cdcpDate: '2023/11/28',
        tr5Date: '2024/03/30',
        striveDate: '',
        tr6Date: '2024/03/30',
        actualSmallBatchDate: '2024/03/30',
        actualMassProductionDate: '2024/03/30',
        isPass: false,
        overallProgress: 100,
        designProgress: 100,
        trialProgress: 100,
        massProgress: 100,
        projectManager: '张经理',
        productManager: '王经理',
        designLead: '李设计师',
        productionLead: '赵主任',
        remarks: '项目已顺利完成量产，达到预期目标。'
      },
      {
        designNo: 'LD3CE/LD3',
        is12Plan: '',
        productLine: '1.帅铃',
        productName: '帅铃S3+2',
        projectStatus: '已量产',
        projectType: '变型II',
        startDate: '2023/12/01',
        cdcpDate: '2024/02/22',
        tr5Date: '2024/05/30',
        striveDate: '2024/05/30',
        tr6Date: '2024/05/30',
        actualSmallBatchDate: '2024/05/30',
        actualMassProductionDate: '2024/03/30',
        isPass: false,
        overallProgress: 95,
        designProgress: 100,
        trialProgress: 100,
        massProgress: 85,
        projectManager: '刘经理',
        productManager: '陈经理',
        designLead: '周设计师',
        productionLead: '吴主任',
        remarks: '项目进入量产阶段，预计下月完成全部产能爬坡。'
      },
      {
        designNo: 'LD3CF/LD3A',
        is12Plan: '是',
        productLine: '1.帅铃',
        productName: '帅铃S3+2 Pro',
        projectStatus: '进行中',
        projectType: '变型I',
        startDate: '2024/01/15',
        cdcpDate: '2024/03/10',
        tr5Date: '2024/07/30',
        striveDate: '2024/07/15',
        tr6Date: '2024/09/30',
        actualSmallBatchDate: '2024/08/15',
        actualMassProductionDate: '',
        isPass: true,
        overallProgress: 70,
        designProgress: 100,
        trialProgress: 60,
        massProgress: 50,
        projectManager: '孙经理',
        productManager: '朱经理',
        designLead: '郑设计师',
        productionLead: '冯主任',
        remarks: 'TR5阶段已完成，正在准备小批量试产。'
      },
      {
        designNo: 'LD3CG/LD3B',
        is12Plan: '是',
        productLine: '2.骏铃',
        productName: '骏铃V5',
        projectStatus: '进行中',
        projectType: '基本型',
        startDate: '2024/02/01',
        cdcpDate: '2024/03/20',
        tr5Date: '2024/08/31',
        striveDate: '2024/08/15',
        tr6Date: '2024/11/30',
        actualSmallBatchDate: '',
        actualMassProductionDate: '',
        isPass: true,
        overallProgress: 45,
        designProgress: 80,
        trialProgress: 30,
        massProgress: 25,
        projectManager: '杨经理',
        productManager: '秦经理',
        designLead: '许设计师',
        productionLead: '何主任',
        remarks: '正在进行设计验证测试，预计下月进入试产阶段。'
      },
      {
        designNo: 'LD3CH/LD3C',
        is12Plan: '否',
        productLine: '3.恺达',
        productName: '恺达X7',
        projectStatus: '计划中',
        projectType: '变动',
        startDate: '2024/03/01',
        cdcpDate: '2024/04/15',
        tr5Date: '2024/10/31',
        striveDate: '2024/10/15',
        tr6Date: '2025/01/31',
        actualSmallBatchDate: '',
        actualMassProductionDate: '',
        isPass: true,
        overallProgress: 20,
        designProgress: 60,
        trialProgress: 10,
        massProgress: 5,
        projectManager: '马经理',
        productManager: '魏经理',
        designLead: '蒋设计师',
        productionLead: '沈主任',
        remarks: '项目启动阶段，正在进行初步设计评审。'
      }
    ];
  },
  
  // 返回上一页
  goBack() {
    tt.navigateBack();
  },
  
  onShow() {
    console.log('详情页显示，产品数据:', this.data.productData);
  }
});