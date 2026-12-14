import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AnalyticsSession } from '../database/analytics-session.entity';
import {
  AnalyticsFunnelDto,
  AnalyticsRangeDto,
} from './dto/analytics-filters.dto';
import {
  AnalyticsFunnel,
  AnalyticsFunnelRow,
  AnalyticsGraph,
  AnalyticsGraphEdge,
  AnalyticsGraphNode,
  AnalyticsNodeDetail,
  AnalyticsNodeOption,
  AnalyticsOverview,
  ANALYTICS_EXIT_NODE,
} from './analytics.types';
import {
  FRICTION_HOTSPOTS_SQL,
  FUNNEL_STEPS_SQL,
  GRAPH_EDGES_SQL,
  GRAPH_NODES_SQL,
  NODE_CHOICES_SQL,
  NODE_FRICTIONS_SQL,
  NODE_OPTIONS_SQL,
  OVERVIEW_SQL,
  TOP_EXITS_SQL,
} from './analytics.queries';
import { toScopeParams } from './analytics.scope';
import { computeFunnel } from './analytics-funnel';

const SESSION_HISTORY_LIMIT = 30;

type SqlParam = Date | string | null;

@Injectable()
export class AnalyticsQueryService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(AnalyticsSession)
    private readonly sessionRepo: Repository<AnalyticsSession>,
  ) {}

  async getOverview(query: AnalyticsRangeDto): Promise<AnalyticsOverview> {
    const scope = toScopeParams(query);
    const [[totals], topExits, frictionHotspots] = await Promise.all([
      this.run<Omit<AnalyticsOverview, 'topExits' | 'frictionHotspots'>>(
        OVERVIEW_SQL,
        scope,
      ),
      this.run<AnalyticsOverview['topExits'][number]>(TOP_EXITS_SQL, scope),
      this.run<AnalyticsOverview['frictionHotspots'][number]>(
        FRICTION_HOTSPOTS_SQL,
        scope,
      ),
    ]);
    return { ...totals, topExits, frictionHotspots };
  }

  async getGraph(query: AnalyticsRangeDto): Promise<AnalyticsGraph> {
    const scope = toScopeParams(query);
    const [nodes, edges] = await Promise.all([
      this.run<AnalyticsGraphNode>(GRAPH_NODES_SQL, scope),
      this.run<AnalyticsGraphEdge>(GRAPH_EDGES_SQL, [
        ...scope,
        ANALYTICS_EXIT_NODE,
      ]),
    ]);
    return { nodes, edges };
  }

  async getNodeDetail(
    node: string,
    query: AnalyticsRangeDto,
  ): Promise<AnalyticsNodeDetail> {
    const scope = toScopeParams(query);
    const [options, choices, frictions] = await Promise.all([
      this.run<AnalyticsNodeOption>(NODE_OPTIONS_SQL, [...scope, node]),
      this.run<AnalyticsNodeDetail['choices'][number]>(NODE_CHOICES_SQL, [
        ...scope,
        node,
        ANALYTICS_EXIT_NODE,
      ]),
      this.run<AnalyticsNodeDetail['frictions'][number]>(NODE_FRICTIONS_SQL, [
        ...scope,
        node,
      ]),
    ]);
    const visits = choices.reduce((total, entry) => total + entry.count, 0);
    const abandons =
      choices.find((entry) => entry.choice === ANALYTICS_EXIT_NODE)?.count ?? 0;
    return { node, visits, abandons, options, choices, frictions };
  }

  async getFunnel(query: AnalyticsFunnelDto): Promise<AnalyticsFunnel> {
    const rows = await this.run<AnalyticsFunnelRow>(
      FUNNEL_STEPS_SQL,
      toScopeParams(query),
    );
    return computeFunnel(query.steps.split(','), rows);
  }

  async getUserSessions(userId: string): Promise<AnalyticsSession[]> {
    return this.sessionRepo.find({
      where: { userId },
      relations: ['steps'],
      order: { startedAt: 'DESC', steps: { seq: 'ASC' } },
      take: SESSION_HISTORY_LIMIT,
    });
  }

  async getSession(sessionId: string): Promise<AnalyticsSession | null> {
    return this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: ['steps'],
      order: { steps: { seq: 'ASC' } },
    });
  }

  private run<T>(sql: string, params: SqlParam[]): Promise<T[]> {
    return this.dataSource.query<T[]>(sql, params);
  }
}
