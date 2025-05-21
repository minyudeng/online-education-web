import request from '@/utils/request';
import type { KnowledgeGraphData, KnowledgeNode } from '@/types/knowledge-graph';

/**
 * 获取课程的知识图谱
 * @param courseId 课程ID
 */
export function getKnowledgeGraph(courseId: number) {
  return request.get(`/analytics/knowledge-graph/course/${courseId}`);
}

/**
 * 获取课程的所有知识点
 * @param courseId 课程ID
 */
export function getKnowledgeNodesByCourseId(courseId: number) {
  return request.get(`/analytics/knowledge-graph/nodes/course/${courseId}`);
}

/**
 * 获取所有知识点
 */
export function getAllKnowledgeNodes() {
  return request.get('/analytics/knowledge-graph/nodes/all');
}

/**
 * 创建或获取知识点
 * @param knowledgeNode 知识点信息
 */
export function createOrGetKnowledgeNode(knowledgeNode: KnowledgeNode) {
  return request.post('/analytics/knowledge-graph/node', knowledgeNode);
}

/**
 * 关联知识点到课程
 * @param courseId 课程ID
 * @param knowledgeId 知识点ID
 */
export function associateKnowledgeNodeToCourse(courseId: number, knowledgeId: number) {
  return request.post(`/analytics/knowledge-graph/node/associate/${courseId}/${knowledgeId}`);
}

/**
 * 添加知识点到课程
 * @param courseId 课程ID
 * @param knowledgeNode 知识点信息
 * @deprecated 使用createOrGetKnowledgeNode和associateKnowledgeNodeToCourse替代
 */
export function addKnowledgeNodeToCourse(courseId: number, knowledgeNode: KnowledgeNode) {
  return request.post(`/analytics/knowledge-graph/node/course/${courseId}`, knowledgeNode);
}

/**
 * 删除课程与知识点的关联
 * @param courseId 课程ID
 * @param knowledgeId 知识点ID
 */
export function removeKnowledgeNodeFromCourse(courseId: number, knowledgeId: number) {
  return request.delete(`/analytics/knowledge-graph/node/course/${courseId}/${knowledgeId}`);
}

/**
 * 添加知识点的父子关系
 * @param parentId 父知识点ID
 * @param childId 子知识点ID
 */
export function addKnowledgeNodeRelation(parentId: number, childId: number) {
  return request.post(`/analytics/knowledge-graph/relation/${parentId}/${childId}`);
}

/**
 * 移除知识点的父子关系
 * @param parentId 父知识点ID
 * @param childId 子知识点ID
 */
export function removeKnowledgeNodeRelation(parentId: number, childId: number) {
  return request.delete(`/analytics/knowledge-graph/relation/${parentId}/${childId}`);
}
