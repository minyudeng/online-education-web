/**
 * 知识点节点类型
 */
export interface KnowledgeNode {
  id: string | number;
  name: string;
  description?: string;
  symbolSize?: number;
  depth?: number;
  draggable?: boolean;
}

/**
 * 知识点连接类型
 */
export interface KnowledgeLink {
  source: string | number;
  target: string | number;
  relationType?: string;
}

/**
 * 知识图谱数据类型
 */
export interface KnowledgeGraphData {
  courseId: number;
  courseName?: string;
  nodes: KnowledgeNode[];
  links: KnowledgeLink[];
} 