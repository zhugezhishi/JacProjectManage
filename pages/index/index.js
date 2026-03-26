// pages/index/index.js
// 导入数据服务模块
import { 
  filterByKeyword, 
  filterRequirementsByDescription,
  multiConditionFilter 
} from './filterUtil.js';
const app = getApp();

// 总览页面数据 overview.js
const overviewAPI = require('./overview.js');

//  需求管理数据 needsManage.js
const needsManageAPI = require('./needsManage.js');

const smallPatchTargetUtils = require('./filterUtilSmallPatchTarget.js');


Page({
  data: {
     // 动态产品线数据
    productLineNeeds: [],
    
    currentYear:26,
    updateTimeDuration: '2026-03-04 14:30',

    // 开发总周期数据
    totalCycleData: [
      { projectType: '基本型C', cycle24: 250, cycle25: 200, cycle26: 180 },
      { projectType: '变形Ⅰ', cycle24: 251, cycle25: 201, cycle26: 181 },
      { projectType: '变形Ⅱ', cycle24: 252, cycle25: 202, cycle26: 182 },
      { projectType: '变动', cycle24: 253, cycle25: 203, cycle26: 183 }
    ],
    
    // 立项→小批数据
    approvalToBatchData: [
      { projectType: '基本型C', cycle24: 230, cycle25: 180, cycle26: 160 },
      { projectType: '变形Ⅰ', cycle24: 231, cycle25: 181, cycle26: 161 },
      { projectType: '变形Ⅱ', cycle24: 232, cycle25: 182, cycle26: 162 },
      { projectType: '变动', cycle24: 233, cycle25: 183, cycle26: 163 }
    ],
    
    // 趋势分析数据
    trendAnalysis: {
      totalCycleReduction: 70,
      approvalReduction: 70
    },

    updateTime: '2026-03-04 10:00',

    // 模拟数据源
    productData: [
      {
        productLine: '帅铃',
        quantity: 20,
        output: 14800,
        passRate: '98.7%',
        duration: 45
      },
      {
        productLine: '骏铃',
        quantity: 30,
        output: 49920,
        passRate: '99.8%',
        duration: 60
      },
      {
        productLine: '康铃',
        quantity: 21,
        output: 79200,
        passRate: '99.0%',
        duration: 30
      },
      {
        productLine: '新能源',
        quantity: 44,
        output: 24750,
        passRate: '99.0%',
        duration: 55
      },
      {
        productLine: 'VAN车',
        quantity: 12,
        output: 11760,
        passRate: '98.0%',
        duration: 40
      },
      {
        productLine: '中重卡',
        quantity: 11,
        output: 17640,
        passRate: '98.0%',
        duration: 35
      }
    ],

    // 页面状态
    activeTab: 'overview',
    activeFilter: null,
    isLoading: true,
    isRefreshing: false,
    
    // 搜索
    searchValue: '',
    
    // 分页
    hasMore: true,
    pageToken: '',
    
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
    },
    
    // 筛选选项（从数据动态获取）
    filterOptions: {
      产品线: ['全部'],
      项目归属: ['全部'],
      变动类型: ['全部'],
      类别: ['全部'],
      平台: ['全部'],
      动力简称: ['全部'],
      变速型式: ['全部'],
      应用场景: ['全部']
    },
    
    // 项目数据
    allProjects: [],
    filteredProjects: [],
    
    // 总览数据
    overviewData: {
      totalProjects: 0,
      inResearch: 0,
      massProduction: 0,
      productLineStats: {},
      changeTypeStats: {},
      statusStats: {}
    },

    // 统计数据显示
    stats: {
      monthTarget: 0,        // 本月小批目标小批(不含切换)
      monthActual: 0,        // 本月实际小批
      yearProjectCount: 0,   // 26年项目数 (含智修智绩)
      researchProjectCount: 0, // 在研项目数 (含智/缓)
      yearMassProduction: 0, // 26年量产项目数
      yearPauseCount: 0      // 26年暂停数
    },

    needsManage:{
      needsSum:0,
      projectApprovalSum:0,
      projectInitSum:0,
      projectCloseSum:0,
      
      
    },

    // 原始数据
    rawDataOverView: [],
    // 筛选后的数据
    filteredDataSmallPatchTarget: []
  },

  onLoad(options) {

    // 可以在这里模拟从网络加载数据
    console.log('模拟数据加载完成', this.data.productData);

    console.log('页面加载，参数:', options);
    
    if (options.tab === 'list') {
      this.setData({ activeTab: 'list' });
    }
    
    // 初始加载数据
    this.loadData();
    this.calculateTrendAnalysis();
  },

   // 行点击事件
   onRowTap(e) {
    console.log('onRowTap');
    const { index, type } = e.currentTarget.dataset;
    let projectType;
    
    if (type === 'total') {
      projectType = this.data.totalCycleData[index].projectType;
    } else {
      projectType = this.data.approvalToBatchData[index].projectType;
    }
    
    // 跳转到详情页，传递项目类型
    tt.navigateTo({
      url: `/pages/detailList/detailList?projectType=${encodeURIComponent(projectType)}`
    });
  },

  onShow() {
    // 页面显示时检查数据是否需要刷新
    if (this.data.activeTab === 'overview') {
      this.updateOverviewData();
    }
  },

  onPullDownRefresh() {
    console.log('下拉刷新');
    this.loadData(true, function() {
      tt.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.activeTab === 'list' && this.data.hasMore) {
      console.log('滚动到底部，加载更多');
      this.loadMoreData();
    }
  },

  // 加载数据
  loadData(isRefresh, callback) {

    // 获取年限 
    const date = new Date();
    const year = date.getFullYear();
    console.log(year); // 输出：2026

    this.setData({
      currentYear:year,
    })

    const that = this;

    // 获取总览页面数据
    try {
      overviewAPI.fetchBitableData()
        .then(data => {
          console.log("获取数据成功", data);

          //筛选本月小批目标数据
          const smallPatchTargetResult = smallPatchTargetUtils.applyDiagramFilter(data);
          console.log('测试结果:', smallPatchTargetResult.length, '条数据符合条件');

          const productLine = '帅铃';
          const shuaiLingSPT = smallPatchTargetUtils.filterByProductLine(smallPatchTargetResult, productLine, {
            productLineField: '产品线',
            matchMode: 'contains'
          });
          console.log(`"${productLine}" 本月小批目标:`, shuaiLingSPT.length, '条');

          const targetDate = '2025-12-30';
          const targetTimestamp = new Date(targetDate).getTime();

          const currentYearToalProject = multiConditionFilter(data, [{field: '实际量产时间', operator: 'lessThan', value: targetTimestamp}]);
          console.log(`项目数找到 ${currentYearToalProject.length} 条记录`);

          const progressProject = multiConditionFilter(data, [{field: '项目状态', operator: 'lessThan', value:'在研' }]);
          console.log(`在研 找到 ${progressProject.length} 条记录`);

          const now = new Date();
          const currentYear = now.getFullYear();
          const currentMonth = now.getMonth(); // 0-11
          
          // 当月第一天
          const firstDay = new Date(currentYear, currentMonth, 1);

          const monthActualTime = firstDay.getTime();
          const monthActualProject = multiConditionFilter(data, [{field: '实际小批时间', operator: 'lessThan', value:monthActualTime }]);
          console.log(`实际小批 找到 ${monthActualProject.length} 条记录`);

  //         // 1. 提取所有产品线（动态识别）
  //       const allProductLines = this.extractProductLines(smallPatchTargetResult);
  //       console.log('提取到的产品线:', allProductLines);

  //       // 2. 初始化产品线统计数组
  //       const productLineStats = [];

  //       // 3. 对每个产品线进行统计
  //       allProductLines.forEach(productLine => {
  //       // 计算统计
  //       const totalDemands = multiConditionFilter(smallPatchTargetResult, [{field: '产品线', operator: 'contains', value: productLine}]);
  //       const formallyApproved = multiConditionFilter(result3, [{field: '产品线', operator: 'contains', value: productLine}]);
  //       const inProgress1 = multiConditionFilter(result4, [{field: '产品线', operator: 'contains', value: productLine}]);
  //       const inProgress2 = multiConditionFilter(result5, [{field: '产品线', operator: 'contains', value: productLine}]);
  //       const closed = multiConditionFilter(result8, [{field: '产品线', operator: 'contains', value: productLine}]);
  
  //       // 获取详细数据源
  //       const detailDataTemp = this.getProductDetailData(result2, productLine);
  
  // // 添加到统计数组
  //       productLineStats.push({
  //         name: productLine,
  //         total: totalDemands.length,
  //         formallyApproved: formallyApproved.length,
  //         inProgress: inProgress1.length + inProgress2.length,
  //         closed: closed.length,
  //         detailData: detailDataTemp,
  //       });
  //     });

  //     // 4. 更新页面数据
  //     this.setData({
  //       productLineStats,
  //     });

          // 更新页面数据
          this.setData({
          stats: {
            monthTarget: smallPatchTargetResult.length,  // 本月小批目标
            monthActual:  0,
            yearProjectCount:  currentYearToalProject.length,
            researchProjectCount: progressProject.length,
            yearMassProduction:  0,
            yearPauseCount:  0
          },
            rawDataOverView: data,
            filteredDataSmallPatchTarget: smallPatchTargetResult
          });
        })
        .catch(error => {
          console.error("获取数据失败", error);
        });
    } catch (error) {
      console.error("调用出错:", error);
    }

    //获取需求管理页面数据
    try {
      needsManageAPI.fetchBitableData()
        .then(data => {
          console.log("获取需求列表数据成功", data);
           // 示例2: 使用通用方法筛选
          const result2 = multiConditionFilter(data,[{field:'需求说明',operator:'contains',value:year}]);
          
          console.log('需求管理 2026 ：',result2.length)

          const result3 = multiConditionFilter(result2,[{field:'需求状态',operator:'contains',value:'项目立项'}]);
          console.log('正式立项 2026 ：',result3.length)

          const result4 = multiConditionFilter(result2,[{field:'需求状态',operator:'contains',value:'立项分析中'},
          {field:'进展概述',operator:'nocontains',value:'暂缓立项'},
          {field:'详细进展跟踪',operator:'nocontains',value:'特殊需求'},
          ]);

           const result5 = multiConditionFilter(result2,[{field:'需求状态',operator:'contains',value:'需求分析中'},
          {field:'进展概述',operator:'nocontains',value:'暂缓立项'},
          {field:'详细进展跟踪',operator:'nocontains',value:'特殊需求'},
          ]);
          const approvalSumTemp = result4.length+result5.length;
          console.log('立项中 2026 ：',approvalSumTemp)

          //已闭环
          const result8 = multiConditionFilter(result2,[{field:'需求状态',operator:'contains',value:'专项'},
          ]); 

          const projectCloseTemp = result2.length - result8.length -  approvalSumTemp;
          console.log('已闭环 2026 ：',projectCloseTemp)
          this.setData({
            needsManage:{
              needsSum:result2.length,
              projectApprovalSum:result3.length,
              projectInitSum:approvalSumTemp,
              projectCloseSum: projectCloseTemp
            },
          });

         // 1. 提取所有产品线（动态识别）
        const allProductLines = this.extractProductLines(result2);
        console.log('提取到的产品线:', allProductLines);

        // 2. 初始化产品线统计数组
        const productLineStats = [];

        // 3. 对每个产品线进行统计
        allProductLines.forEach(productLine => {
        // 计算统计
        const totalDemands = multiConditionFilter(result2, [{field: '需求提交单位', operator: 'contains', value: productLine}]);
        const formallyApproved = multiConditionFilter(result3, [{field: '需求提交单位', operator: 'contains', value: productLine}]);
        const inProgress1 = multiConditionFilter(result4, [{field: '需求提交单位', operator: 'contains', value: productLine}]);
        const inProgress2 = multiConditionFilter(result5, [{field: '需求提交单位', operator: 'contains', value: productLine}]);
        const closed = multiConditionFilter(result8, [{field: '需求提交单位', operator: 'contains', value: productLine}]);
  
        // 获取详细数据源
        const detailDataTemp = this.getProductDetailData(result2, productLine);
  
  // 添加到统计数组
        productLineStats.push({
          name: productLine,
          totalDemands: totalDemands.length,
          formallyApproved: formallyApproved.length,
          inProgress: inProgress1.length + inProgress2.length,
          closed: closed.length,
          detailData: detailDataTemp,
        });
      });

      // 4. 更新页面数据
      this.setData({
        productLineStats,
      });

        })
        .catch(error => {
          console.error("获取数据失败", error);
        });
      } catch (error) {
        console.error("调用出错:", error);
      }
    
    if (isRefresh) {
      that.setData({
        isLoading: true,
        isRefreshing: true,
        allProjects: [],
        filteredProjects: [],
        pageToken: '',
        hasMore: true
      });
    } else {
      that.setData({ isLoading: true });
    }
    
    // 构建筛选参数
    const filterParams = that.buildFilterParams();
    
    console.log('加载数据，筛选参数:', filterParams);
    
    app.readTableData(filterParams, that.data.pageToken, function(err, data) {
      if (err) {
        console.error('加载数据失败:', err);
        
        tt.showToast({
          title: '加载失败: ' + (err.msg || '未知错误'),
          icon: 'none',
          duration: 3000
        });
        
        that.setData({ 
          isLoading: false,
          isRefreshing: false,
          allProjects: [],
          filteredProjects: []
        });
        
        if (callback) callback(false);
        return;
      }
      
      console.log('数据加载成功:', data);
      
      // 处理数据
      const items = data.items || [];
      const projects = that.processProjectData(items);
      const allProjects = isRefresh ? projects : [...that.data.allProjects, ...projects];
      
      // 从数据中提取筛选选项
      that.extractFilterOptions(allProjects);
      
      // 应用搜索过滤
      const filteredProjects = that.applySearchFilter(allProjects);
      
      // 更新数据
      that.setData({
        allProjects: allProjects,
        filteredProjects: filteredProjects,
        pageToken: data.page_token || '',
        hasMore: !!data.page_token,
        isLoading: false,
        isRefreshing: false
      });
      
      // 更新总览数据
      that.updateOverviewData(allProjects);
      
      if (callback) callback(true);
    });
  },

  
  // 获取产品线详细数据
  getProductDetailData(productData, productName) {
    if (!productData || productData.length === 0) {
      return [];
    }
    
    // 返回详细的分类数据
    return {
      // 需求总数数据
      totalDemandsData: productData,
      
      // 正式立项数据
      formallyApprovedData: multiConditionFilter(productData, [
        { field: '需求状态', operator: 'contains', value: '正式立项' }
      ]),
      
      // 立项中数据（两个条件的并集）
      inProgressData: [
        ...multiConditionFilter(productData, [
          { field: '需求状态', operator: 'contains', value: '立项中' },
          { field: '进展概述', operator: 'notcontains', value: '暂缓立项' }
        ]),
        ...multiConditionFilter(productData, [
          { field: '需求状态', operator: 'contains', value: '立项中' },
          { field: '详细进展跟踪', operator: 'notcontains', value: '特殊需求' }
        ])
      ],
      
      // 已闭环数据
      closedData: multiConditionFilter(productData, [
        { field: '需求状态', operator: 'contains', value: '已闭环' }
      ]),
      
      // // 按状态分组的数据
      // byStatus: groupDataByStatus(productData),
      
      // // 按优先级分组的数据
      // byPriority: groupDataByPriority(productData),
      
      // // 按月分组的数据
      // byMonth: groupDataByMonth(productData)
    };
  },

  // 从数据中提取所有产品线
  extractProductLines(data) {
    if (!Array.isArray(data) || data.length === 0) {
      return ['暂无数据'];
    }
    
    const productLines = new Set();
    
    data.forEach(item => {
      const productLine = item.需求提交单位;
    // 修复：先转换为字符串，再调用 trim
    if (productLine != null) { // 检查非 null/undefined
      const textString = productLine[0].text; // "1.帅铃"
      // 提取“帅铃”部分
      const result = textString.split('.')[1]; // 或使用 textString.substring(2)
      console.log(result); // 输出："帅铃"
      if (result) {
        productLines.add(result);
      }
    }
    });
    
    // 如果没有找到产品线，返回默认值
    if (productLines.size === 0) {
      return ['未分类'];
    }
    
    return Array.from(productLines);
  },

  // 加载更多数据
  loadMoreData() {
    const that = this;
    const { pageToken, hasMore, isLoading } = that.data;
    
    if (!hasMore || isLoading) {
      return;
    }
    
    that.setData({ isLoading: true });
    
    const filterParams = that.buildFilterParams();
    
    app.readTableData(filterParams, pageToken, function(err, data) {
      if (err) {
        console.error('加载更多数据失败:', err);
        that.setData({ isLoading: false });
        return;
      }
      
      if (data && data.items) {
        const newProjects = that.processProjectData(data.items);
        const allProjects = [...that.data.allProjects, ...newProjects];
        const filteredProjects = that.applySearchFilter(allProjects);
        
        that.setData({
          allProjects: allProjects,
          filteredProjects: filteredProjects,
          pageToken: data.page_token || '',
          hasMore: !!data.page_token,
          isLoading: false
        });
        
        // 更新总览数据
        that.updateOverviewData(allProjects);
      } else {
        that.setData({ 
          isLoading: false,
          hasMore: false 
        });
      }
    });
  },

  // 处理项目数据
  processProjectData(items) {
    return items.map(item => {
      const fields = item.fields || {};
      return {
        id: item.record_id,
        // 主要字段
        规划产品名称: fields['规划产品名称'] || '未命名',
        产品线: fields['产品线'] || '未分类',
        项目归属: fields['项目归属'] || '未分配',
        排序: fields['排序'] || 0,
        变动类型: fields['变动类型'] || '未知',
        类别: fields['类别'] || '未知',
        平台: fields['平台'] || '-',
        动力简称: fields['动力简称'] || '-',
        变速型式: fields['变速型式'] || '-',
        应用场景: fields['应用场景'] || '-',
        预计年销量: fields['预计年销量/台'] || 0,
        品牌品系: fields['品牌品系'] || '-',
        轴距: fields['轴距'] || '-',
        
        // 显示用字段
        displayName: fields['规划产品名称'] || '未命名项目',
        productLine: fields['产品线'] || '未分类',
        changeType: fields['变动类型'] || '未知',
        status: fields['类别'] || '未知',
        platform: fields['平台'] || '-',
        power: fields['动力简称'] || '-',
        transmission: fields['变速型式'] || '-',
        scene: fields['应用场景'] || '-',
        expectedSales: fields['预计年销量/台'] || 0,
        brandSeries: fields['品牌品系'] || '-',
        wheelbase: fields['轴距'] || '-',
        
        // 状态颜色
        statusColor: this.getStatusColor(fields['类别']),
        changeTypeColor: this.getChangeTypeColor(fields['变动类型'])
      };
    });
  },

  // 获取状态颜色
  getStatusColor(status) {
    if (!status) return 'gray';
    if (status.includes('在研') || status.includes('研发')) return 'blue';
    if (status.includes('量产')) return 'green';
    if (status.includes('暂停')) return 'orange';
    if (status.includes('完成')) return 'gray';
    return 'gray';
  },

  // 获取变动类型颜色
  getChangeTypeColor(changeType) {
    if (!changeType) return 'gray';
    if (changeType.includes('大改')) return 'red';
    if (changeType.includes('中改')) return 'orange';
    if (changeType.includes('新开发')) return 'green';
    if (changeType.includes('年度')) return 'blue';
    return 'gray';
  },

  // 从数据中提取筛选选项
  extractFilterOptions(projects) {
    const options = {
      产品线: new Set(['全部']),
      项目归属: new Set(['全部']),
      变动类型: new Set(['全部']),
      类别: new Set(['全部']),
      平台: new Set(['全部']),
      动力简称: new Set(['全部']),
      变速型式: new Set(['全部']),
      应用场景: new Set(['全部'])
    };
    
    projects.forEach(project => {
      if (project.产品线) options.产品线.add(project.产品线);
      if (project.项目归属) options.项目归属.add(project.项目归属);
      if (project.变动类型) options.变动类型.add(project.变动类型);
      if (project.类别) options.类别.add(project.类别);
      if (project.平台) options.平台.add(project.平台);
      if (project.动力简称) options.动力简称.add(project.动力简称);
      if (project.变速型式) options.变速型式.add(project.变速型式);
      if (project.应用场景) options.应用场景.add(project.应用场景);
    });
    
    // 转换为数组
    const filterOptions = {};
    Object.keys(options).forEach(key => {
      filterOptions[key] = Array.from(options[key]).filter(Boolean).sort();
    });
    
    this.setData({ filterOptions });
  },

  // 构建筛选参数
  buildFilterParams() {
    const params = {};
    const filterData = this.data.filterData;
    
    // 只传递非"全部"的筛选条件
    Object.keys(filterData).forEach(key => {
      if (filterData[key] && filterData[key] !== '全部') {
        params[key] = filterData[key];
      }
    });
    
    // 搜索条件
    if (this.data.searchValue) {
      params.searchText = this.data.searchValue;
    }
    
    return params;
  },

  // 应用搜索过滤
  applySearchFilter(projects) {
    const searchValue = this.data.searchValue;
    if (!searchValue || searchValue.trim() === '') {
      return projects;
    }
    
    const searchLower = searchValue.toLowerCase().trim();
    return projects.filter(project => {
      return (
        (project.规划产品名称 && project.规划产品名称.toLowerCase().includes(searchLower)) ||
        (project.产品线 && project.产品线.toLowerCase().includes(searchLower)) ||
        (project.品牌品系 && project.品牌品系.toLowerCase().includes(searchLower)) ||
        (project.应用场景 && project.应用场景.toLowerCase().includes(searchLower))
      );
    });
  },

  // 更新总览数据
  updateOverviewData(projects = null) {
    const data = projects || this.data.allProjects;
    
    // 总项目数
    const totalProjects = data.length;
    
    // 在研项目数
    const inResearch = data.filter(p => 
      p.类别 && (p.类别.includes('在研') || p.类别.includes('研发'))
    ).length;
    
    // 量产项目数
    const massProduction = data.filter(p => 
      p.类别 && p.类别.includes('量产')
    ).length;
    
    // 按产品线统计
    const productLineStats = {};
    data.forEach(project => {
      const line = project.产品线 || '其他';
      if (!productLineStats[line]) {
        productLineStats[line] = { total: 0, inResearch: 0, massProduction: 0 };
      }
      
      productLineStats[line].total++;
      
      if (project.类别 && (project.类别.includes('在研') || project.类别.includes('研发'))) {
        productLineStats[line].inResearch++;
      }
      
      if (project.类别 && project.类别.includes('量产')) {
        productLineStats[line].massProduction++;
      }
    });
    
    // 按变动类型统计
    const changeTypeStats = {};
    data.forEach(project => {
      const type = project.变动类型 || '未知';
      if (!changeTypeStats[type]) {
        changeTypeStats[type] = 0;
      }
      changeTypeStats[type]++;
    });
    
    // 按状态统计
    const statusStats = {};
    data.forEach(project => {
      const status = project.类别 || '未知';
      if (!statusStats[status]) {
        statusStats[status] = 0;
      }
      statusStats[status]++;
    });
    
    this.setData({
      overviewData: {
        totalProjects,
        inResearch,
        massProduction,
        productLineStats,
        changeTypeStats,
        statusStats
      }
    });
  },

  // 切换标签页
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ 
      activeTab: tab,
      activeFilter: null
    });
    
    if (tab === 'overview') {
      this.updateOverviewData();
    }
  },

  // 切换筛选器
  toggleFilter(e) {
    const filterType = e.currentTarget.dataset.filter;
    this.setData({
      activeFilter: this.data.activeFilter === filterType ? null : filterType
    });
  },

  // 选择筛选值
  selectFilterValue(e) {
    const { type, value } = e.currentTarget.dataset;
    console.log('选择筛选值:', type, value);
    
    // 更新筛选数据
    const filterData = { ...this.data.filterData };
    filterData[type] = value;
    
    this.setData({
      filterData,
      activeFilter: null,
      pageToken: '',
      hasMore: true
    });
    
    // 更新全局筛选条件
    app.updateFilter(type, value);
    
    // 重新加载数据
    this.loadData(true);
  },

  // 重置所有筛选
  resetAllFilters() {
    const resetData = app.resetFilters();
    this.setData({
      filterData: resetData,
      activeFilter: null,
      pageToken: '',
      hasMore: true,
      searchValue: ''
    });
    
    // 重新加载数据
    this.loadData(true);
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchValue: e.detail.value
    });
  },

  // 执行搜索
  onSearch() {
    this.setData({
      filteredProjects: this.applySearchFilter(this.data.allProjects)
    });
  },

  // 清除搜索
  clearSearch() {
    this.setData({
      searchValue: '',
      filteredProjects: this.data.allProjects
    });
  },

  // 跳转到详情页
  goToDetail(e) {
    const projectId = e.currentTarget.dataset.id;
    if (projectId) {
      tt.navigateTo({
        url: `/pages/detailSingle/detailSingle?id=${projectId}`
      });
    }
  },

  // 刷新数据
  refreshData() {
    this.loadData(true);
  },


  // 获取筛选器显示文本
  getFilterDisplayText(type) {
    const value = this.data.filterData[type];
    if (value === '全部') {
      return this.getFilterLabel(type);
    }
    return value;
  },

  // 获取筛选器标签
  getFilterLabel(type) {
    const labels = {
      '产品线': '产品线',
      '项目归属': '归属',
      '变动类型': '类型',
      '类别': '状态',
      '平台': '平台',
      '动力简称': '动力',
      '变速型式': '变速',
      '应用场景': '场景'
    };
    return labels[type] || type;
  },

  // 计算趋势分析数据
  calculateTrendAnalysis() {
    const totalCycleData = this.data.totalCycleData;
    const approvalToBatchData = this.data.approvalToBatchData;
    
    // 计算开发总周期的平均减少天数
    let totalReductionSum = 0;
    totalCycleData.forEach(item => {
      totalReductionSum += (item.cycle24 - item.cycle26);
    });
    const avgTotalReduction = Math.round(totalReductionSum / totalCycleData.length);
    
    // 计算立项→小批的平均减少天数
    let approvalReductionSum = 0;
    approvalToBatchData.forEach(item => {
      approvalReductionSum += (item.cycle24 - item.cycle26);
    });
    const avgApprovalReduction = Math.round(approvalReductionSum / approvalToBatchData.length);
    
    // 更新数据
    this.setData({
      'trendAnalysis.totalCycleReduction': avgTotalReduction,
      'trendAnalysis.approvalReduction': avgApprovalReduction
    });
  },
  
  // 刷新数据（模拟）
  refreshDurationData() {
    // 模拟数据刷新
    const newTime = new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    this.setData({
      updateTime: newTime
    });
    
    tt.showToast({
      title: '数据已刷新',
      icon: 'success',
      duration: 1500
    });
  }
});