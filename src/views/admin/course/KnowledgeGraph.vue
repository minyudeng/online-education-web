<template>
  <div class="knowledge-graph-container">
    <div class="header-section">
      <h2>课程知识图谱</h2>
      <div class="course-info" v-if="selectedCourse && selectedCourseName">
        <el-tag size="large" type="success">当前课程: {{ selectedCourseName }}</el-tag>
      </div>
      <div class="tools">
        <el-select 
          v-model="selectedCourse" 
          placeholder="选择课程" 
          @change="handleCourseChange"
          filterable
          clearable
          style="width: 300px"
        >
          <el-option
            v-for="item in courseOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <div class="course-option">
              <span>{{ item.label }}</span>
            </div>
          </el-option>
        </el-select>
        <el-button type="primary" @click="refreshGraph">刷新</el-button>
      </div>
    </div>
    
    <el-tabs v-model="activeTab">
      <el-tab-pane label="知识图谱" name="graph">
        <el-card class="graph-card">
          <div ref="chartRef" class="chart-container"></div>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="知识点管理" name="knowledge">
        <el-card class="manage-card">
          <div class="card-header">
            <h3>知识点列表</h3>
            <el-button type="primary" size="small" @click="openAddKnowledgeDialog">添加知识点</el-button>
          </div>
          
          <el-table :data="knowledgeNodes" border style="width: 100%" v-loading="loading">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="知识点名称" />
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column prop="depth" label="层级" width="80" />
            <el-table-column label="操作" width="250">
              <template #default="scope">
                <el-button type="primary" size="small" @click="openAddChildDialog(scope.row)">添加子知识点</el-button>
                <el-button type="danger" size="small" @click="handleRemoveKnowledge(scope.row)">移除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="关系管理" name="relations">
        <el-card class="manage-card">
          <div class="card-header">
            <h3>知识点关系</h3>
            <el-button type="primary" size="small" @click="openAddRelationDialog">添加关系</el-button>
          </div>
          
          <el-table :data="knowledgeRelations" border style="width: 100%" v-loading="loading">
            <el-table-column label="父知识点" min-width="120">
              <template #default="scope">
                {{ getKnowledgeNameById(scope.row.source) }}
              </template>
            </el-table-column>
            <el-table-column label="子知识点" min-width="120">
              <template #default="scope">
                {{ getKnowledgeNameById(scope.row.target) }}
              </template>
            </el-table-column>
            <el-table-column label="关系类型" prop="relationType" width="120" />
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button type="danger" size="small" @click="handleRemoveRelation(scope.row)">
                  删除关系
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 添加知识点对话框 -->
    <el-dialog v-model="addKnowledgeDialog" title="添加知识点" width="500px">
      <el-form :model="knowledgeForm" label-width="100px" ref="knowledgeFormRef">
        <el-form-item label="知识点名称" prop="name" :rules="[{ required: true, message: '请输入知识点名称', trigger: 'blur' }]">
          <el-input v-model="knowledgeForm.name" placeholder="请输入知识点名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="knowledgeForm.description" type="textarea" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="层级" prop="depth">
          <el-input-number v-model="knowledgeForm.depth" :min="0" :max="10" />
        </el-form-item>
        <el-form-item label="节点大小" prop="symbolSize">
          <el-input-number v-model="knowledgeForm.symbolSize" :min="20" :max="60" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addKnowledgeDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAddKnowledge">确认</el-button>
      </template>
    </el-dialog>
    
    <!-- 添加子知识点对话框 -->
    <el-dialog v-model="addChildDialog" title="添加子知识点" width="500px">
      <p>为 <strong>{{ parentNode?.name }}</strong> 添加子知识点</p>
      <el-form :model="childForm" label-width="100px" ref="childFormRef">
        <el-form-item label="知识点名称" prop="name" :rules="[{ required: true, message: '请输入知识点名称', trigger: 'blur' }]">
          <el-input v-model="childForm.name" placeholder="请输入知识点名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="childForm.description" type="textarea" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="节点大小" prop="symbolSize">
          <el-input-number v-model="childForm.symbolSize" :min="20" :max="60" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addChildDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAddChildKnowledge">确认</el-button>
      </template>
    </el-dialog>
    
    <!-- 添加关系对话框 -->
    <el-dialog v-model="addRelationDialog" title="添加知识点关系" width="500px">
      <el-form :model="relationForm" label-width="100px" ref="relationFormRef">
        <el-form-item label="父知识点" prop="parentId" :rules="[{ required: true, message: '请选择父知识点', trigger: 'change' }]">
          <el-select v-model="relationForm.parentId" placeholder="请选择父知识点">
            <el-option
              v-for="item in allKnowledgeNodes"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="子知识点" prop="childId" :rules="[{ required: true, message: '请选择子知识点', trigger: 'change' }]">
          <el-select v-model="relationForm.childId" placeholder="请选择子知识点">
            <el-option
              v-for="item in allKnowledgeNodes.filter(i => i.id !== relationForm.parentId)"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addRelationDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAddRelation">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import * as echarts from 'echarts';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  getKnowledgeGraph, 
  getKnowledgeNodesByCourseId, 
  getAllKnowledgeNodes as fetchAllKnowledgeNodes, 
  addKnowledgeNodeToCourse, 
  removeKnowledgeNodeFromCourse, 
  addKnowledgeNodeRelation, 
  removeKnowledgeNodeRelation,
  createOrGetKnowledgeNode,
  associateKnowledgeNodeToCourse
} from '@/api/knowledge-graph';
import { getCourseList } from '@/api/course';
import type { KnowledgeNode, KnowledgeLink } from '@/types/knowledge-graph';

// 图表实例和DOM引用
const chartRef = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;

// 选项卡
const activeTab = ref('graph');

// 加载状态
const loading = ref(false);

// 课程数据状态
const selectedCourse = ref('');
const courseOptions = ref<{value: string, label: string}[]>([]);
const selectedCourseName = ref('');

// 知识点和关系数据
const knowledgeNodes = ref<KnowledgeNode[]>([]);
const knowledgeRelations = ref<KnowledgeLink[]>([]);
const allKnowledgeNodes = ref<KnowledgeNode[]>([]);

// 对话框状态
const addKnowledgeDialog = ref(false);
const addChildDialog = ref(false);
const addRelationDialog = ref(false);

// 表单数据
const knowledgeForm = ref<KnowledgeNode>({
  id: '',
  name: '',
  description: '',
  depth: 0,
  symbolSize: 40,
  draggable: true
});

const childForm = ref<KnowledgeNode>({
  id: '',
  name: '',
  description: '',
  symbolSize: 30,
  draggable: true
});

const relationForm = ref({
  parentId: '',
  childId: ''
});

// 保存当前选择的父节点
const parentNode = ref<KnowledgeNode | null>(null);

// 加载课程列表
const loadCourseOptions = async () => {
  try {
    loading.value = true;
    const res = await getCourseList({
      current: 1,
      size: 100
    });
    if (res && res.list) {
      courseOptions.value = res.list.map((course) => ({
        value: course.id.toString(),
        label: course.title
      }));
    }
  } catch (error) {
    console.error('加载课程列表失败', error);
    ElMessage.error('加载课程列表失败');
  } finally {
    loading.value = false;
  }
};

// 获取所有知识点
const loadAllKnowledgeNodes = async () => {
  try {
    loading.value = true;
    const res = await fetchAllKnowledgeNodes();
    allKnowledgeNodes.value = res || [];
  } catch (error) {
    console.error('获取所有知识点失败', error);
    ElMessage.error('获取所有知识点失败');
  } finally {
    loading.value = false;
  }
};

// 根据ID获取知识点名称
const getKnowledgeNameById = (id: string | number) => {
  const node = allKnowledgeNodes.value.find(n => n.id == id);
  return node ? node.name : `未知(${id})`;
};

// 初始化图表
const initChart = () => {
  if (chartRef.value) {
    chart = echarts.init(chartRef.value);
    
    // 设置图表默认配置
    const option: echarts.EChartsOption = {
      title: {
        text: '课程知识图谱',
        subtext: '选择课程查看知识点层级结构\n提示：您可以拖动节点调整位置',
        top: 'top',
        left: 'center'
      },
      tooltip: {
        formatter: (params: any) => {
          if (params.dataType === 'node') {
            const depthNames = ['核心概念', '一级知识点', '二级知识点', '三级知识点'];
            const depth = params.data?.depth ?? 0;
            return `
              <div style="font-weight:bold;margin-bottom:5px;">${params.name}</div>
              <div>层级：${depthNames[depth] || '知识点'}</div>
              <div>提示：可以拖动此节点</div>
            `;
          }
          return '';
        }
      },
      legend: {
        show: true,
        data: ['核心概念', '一级知识点', '二级知识点', '三级知识点'],
        orient: 'vertical',
        left: 'left',
        top: 'middle',
        selectedMode: 'multiple'
      },
      series: [{
        type: 'graph',
        layout: 'force',
        data: [],
        links: [],
        categories: [
          { name: '核心概念' },
          { name: '一级知识点' },
          { name: '二级知识点' },
          { name: '三级知识点' }
        ],
        roam: true,
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          fontSize: 12,
          fontWeight: 'normal'
        },
        lineStyle: {
          color: 'source',
          curveness: 0.3,
          width: 1.5
        },
        emphasis: {
          focus: 'adjacency',
          scale: 1.2,
          lineStyle: {
            width: 3
          }
        },
        force: {
          repulsion: 120,
          edgeLength: 80,
          gravity: 0.1,
          friction: 0.2
        },
        draggable: true,
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1,
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        },
        edgeSymbol: ['none', 'arrow'],
        edgeSymbolSize: [0, 8]
      }]
    };
    
    chart.setOption(option);
    
    // 注册节点拖拽结束事件
    chart.on('dragend', function() {
      // 如果需要在拖拽结束时执行某些操作，可以在这里添加
      ElMessage.success('节点位置已调整');
    });
    
    // 窗口大小变化时，重新调整图表大小
    window.addEventListener('resize', handleResize);
  }
};

// 处理窗口大小变化
const handleResize = () => {
  chart?.resize();
};

// 根据深度获取节点颜色
const getColorByDepth = (depth: number) => {
  const colors = [
    '#5470c6', // 深蓝 - 根节点
    '#91cc75', // 绿色 - 一级节点
    '#fac858', // 黄色 - 二级节点
    '#ee6666', // 红色 - 三级节点
    '#73c0de'  // 浅蓝 - 四级节点
  ];
  return colors[Math.min(depth, colors.length - 1)];
};

// 根据深度获取节点符号
const getSymbolByDepth = (depth: number) => {
  const symbols = [
    'circle', // 根节点
    'rect',   // 一级节点
    'roundRect', // 二级节点
    'triangle', // 三级节点
  ];
  return symbols[Math.min(depth, symbols.length - 1)];
};

// 加载指定课程的知识图谱
const loadKnowledgeGraph = async () => {
  if (!selectedCourse.value || !chart) return;
  
  try {
    loading.value = true;
    const res = await getKnowledgeGraph(parseInt(selectedCourse.value));
    
    if (!res || (!res.nodes && !res.links)) {
      ElMessage.warning('该课程暂无知识图谱数据');
      knowledgeNodes.value = [];
      knowledgeRelations.value = [];
      chart.setOption({ series: [{ data: [], links: [] }] });
      return;
    }
    
    // 更新数据
    knowledgeNodes.value = res.nodes || [];
    knowledgeRelations.value = res.links || [];
    
    // 处理节点数据，添加样式和分类
    const processedNodes = knowledgeNodes.value.map((node: any) => {
      // 节点深度
      const depth = node.depth || 0;
      
      // 返回处理后的节点数据
      return {
        ...node,
        category: depth,
        // 根据深度设置不同的符号
        symbol: getSymbolByDepth(depth),
        // 根据深度设置不同的颜色
        itemStyle: {
          color: getColorByDepth(depth)
        }
      };
    });
    
    // 完全重置图表配置
    chart.setOption({
      title: {
        text: `课程知识图谱 - ${courseOptions.value.find(item => item.value === selectedCourse.value)?.label || ''}`,
        subtext: '选择课程查看知识点层级结构\n提示：您可以拖动节点调整位置',
        top: 'top',
        left: 'center'
      },
      tooltip: {
        formatter: (params: any) => {
          if (params.dataType === 'node') {
            const depthNames = ['核心概念', '一级知识点', '二级知识点', '三级知识点'];
            const depth = params.data?.depth ?? 0;
            return `
              <div style="font-weight:bold;margin-bottom:5px;">${params.name}</div>
              <div>层级：${depthNames[depth] || '知识点'}</div>
              <div>提示：可以拖动此节点</div>
            `;
          }
          return '';
        }
      },
      legend: {
        show: true,
        data: ['核心概念', '一级知识点', '二级知识点', '三级知识点'],
        orient: 'vertical',
        left: 'left',
        top: 'middle',
        selectedMode: 'multiple'
      },
      series: [{
        type: 'graph',
        layout: 'force',
        data: processedNodes,
        links: knowledgeRelations.value,
        categories: [
          { name: '核心概念' },
          { name: '一级知识点' },
          { name: '二级知识点' },
          { name: '三级知识点' }
        ],
        roam: true,
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          fontSize: 12,
          fontWeight: 'normal'
        },
        lineStyle: {
          color: 'source',
          curveness: 0.3,
          width: 1.5
        },
        emphasis: {
          focus: 'adjacency',
          scale: 1.2,
          lineStyle: {
            width: 3
          }
        },
        force: {
          repulsion: 120,
          edgeLength: 80,
          gravity: 0.1,
          friction: 0.2
        },
        draggable: true,
        edgeSymbol: ['none', 'arrow'],
        edgeSymbolSize: [0, 8],
        symbolSize: (value: any, params: any) => {
          const node = params.data;
          return node.symbolSize || 30;  // 使用节点定义的大小或默认值
        }
      }]
    }, true); // 设置为 true 完全覆盖之前的配置
    
    // 添加初始时的缩放和平移动画
    setTimeout(() => {
      chart?.dispatchAction({
        type: 'graphRoam',
        zoom: 1.2,
        deltaX: -50,
        deltaY: 0
      });
    }, 500);
  } catch (error) {
    console.error('获取知识图谱失败', error);
    ElMessage.error('获取知识图谱失败');
  } finally {
    loading.value = false;
  }
};

// 刷新图表
const refreshGraph = () => {
  if (selectedCourse.value) {
    // 如果需要强制重新创建图表
    if (chart) {
      chart.dispose();
      chart = null;
    }
    
    if (!chart && chartRef.value) {
      chart = echarts.init(chartRef.value);
    }
    
    loadKnowledgeGraph();
  } else {
    // 如果没有选择课程，提示用户
    ElMessage.warning('请先选择一个课程');
  }
};

// 打开添加知识点对话框
const openAddKnowledgeDialog = () => {
  if (!selectedCourse.value) {
    ElMessage.warning('请先选择一个课程');
    return;
  }
  
  knowledgeForm.value = {
    id: '',
    name: '',
    description: '',
    depth: 0,
    symbolSize: 40,
    draggable: true
  };
  
  addKnowledgeDialog.value = true;
};

// 打开添加子知识点对话框
const openAddChildDialog = (node: KnowledgeNode) => {
  if (!selectedCourse.value) {
    ElMessage.warning('请先选择一个课程');
    return;
  }
  
  parentNode.value = node;
  childForm.value = {
    id: '',
    name: '',
    description: '',
    depth: (node.depth || 0) + 1,
    symbolSize: 30,
    draggable: true
  };
  
  addChildDialog.value = true;
};

// 打开添加关系对话框
const openAddRelationDialog = () => {
  if (!selectedCourse.value) {
    ElMessage.warning('请先选择一个课程');
    return;
  }
  
  relationForm.value = {
    parentId: '',
    childId: ''
  };
  
  // 加载所有知识点
  loadAllKnowledgeNodes();
  addRelationDialog.value = true;
};

// 添加知识点到课程
const handleAddKnowledge = async () => {
  if (!selectedCourse.value) {
    ElMessage.warning('请先选择一个课程');
    return;
  }
  
  try {
    loading.value = true;
    await addKnowledgeNodeToCourse(parseInt(selectedCourse.value), knowledgeForm.value);
    ElMessage.success('知识点添加成功');
    addKnowledgeDialog.value = false;
    
    // 重新加载数据
    loadKnowledgeGraph();
  } catch (error) {
    console.error('添加知识点失败', error);
    ElMessage.error('添加知识点失败');
  } finally {
    loading.value = false;
  }
};

// 添加子知识点
const handleAddChildKnowledge = async () => {
  if (!selectedCourse.value || !parentNode.value) {
    ElMessage.warning('参数错误');
    return;
  }
  
  try {
    loading.value = true;
    // 1. 创建子知识点
    const childId = await createOrGetKnowledgeNode(childForm.value);
    
    // 2. 关联子知识点到课程
    await associateKnowledgeNodeToCourse(parseInt(selectedCourse.value), childId);
    
    // 3. 添加父子关系
    await addKnowledgeNodeRelation(parseInt(parentNode.value.id as string), childId);
    
    ElMessage.success('子知识点添加成功');
    addChildDialog.value = false;
    
    // 重新加载数据
    loadKnowledgeGraph();
  } catch (error) {
    console.error('添加子知识点失败', error);
    ElMessage.error('添加子知识点失败');
  } finally {
    loading.value = false;
  }
};

// 添加知识点关系
const handleAddRelation = async () => {
  if (!relationForm.value.parentId || !relationForm.value.childId) {
    ElMessage.warning('请选择父节点和子节点');
    return;
  }
  
  try {
    loading.value = true;
    await addKnowledgeNodeRelation(parseInt(relationForm.value.parentId as string), parseInt(relationForm.value.childId as string));
    ElMessage.success('关系添加成功');
    addRelationDialog.value = false;
    
    // 重新加载数据
    loadKnowledgeGraph();
  } catch (error) {
    console.error('添加关系失败', error);
    ElMessage.error('添加关系失败');
  } finally {
    loading.value = false;
  }
};

// 移除知识点
const handleRemoveKnowledge = async (node: KnowledgeNode) => {
  if (!selectedCourse.value) {
    ElMessage.warning('请先选择一个课程');
    return;
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要将知识点 "${node.name}" 从当前课程中移除吗？此操作不会删除知识点本身。`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    loading.value = true;
    await removeKnowledgeNodeFromCourse(parseInt(selectedCourse.value), parseInt(node.id as string));
    ElMessage.success('知识点移除成功');
    
    // 重新加载数据
    loadKnowledgeGraph();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('移除知识点失败', error);
      ElMessage.error('移除知识点失败');
    }
  } finally {
    loading.value = false;
  }
};

// 移除知识点关系
const handleRemoveRelation = async (relation: KnowledgeLink) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 "${getKnowledgeNameById(relation.source)}" 和 "${getKnowledgeNameById(relation.target)}" 之间的关系吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    loading.value = true;
    await removeKnowledgeNodeRelation(parseInt(relation.source as string), parseInt(relation.target as string));
    ElMessage.success('关系删除成功');
    
    // 重新加载数据
    loadKnowledgeGraph();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除关系失败', error);
      ElMessage.error('删除关系失败');
    }
  } finally {
    loading.value = false;
  }
};

// 处理课程选择变更
const handleCourseChange = (value: string) => {
  if (value) {
    // 设置选中课程名称
    const course = courseOptions.value.find(item => item.value === value);
    if (course) {
      selectedCourseName.value = course.label;
    }
    // 加载知识图谱
    loadKnowledgeGraph();
  } else {
    // 清除选择
    selectedCourseName.value = '';
    knowledgeNodes.value = [];
    knowledgeRelations.value = [];
    if (chart) {
      chart.setOption({ series: [{ data: [], links: [] }] });
    }
  }
};

// 组件挂载完成后初始化图表
onMounted(() => {
  initChart();
  loadCourseOptions();
  loadAllKnowledgeNodes();
});

// 组件卸载前清理资源
onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chart?.dispose();
  chart = null;
});
</script>

<style scoped>
.knowledge-graph-container {
  padding: 20px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.header-section h2 {
  margin: 0;
  color: #303133;
}

.course-info {
  margin: 5px 0;
  display: flex;
  align-items: center;
}

.tools {
  display: flex;
  gap: 10px;
  align-items: center;
}

.graph-card {
  margin-bottom: 20px;
}

.chart-container {
  width: 100%;
  height: 600px;
}

.manage-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header h3 {
  margin: 0;
  color: #303133;
}

.course-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style> 