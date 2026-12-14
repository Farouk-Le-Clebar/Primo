import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './database/user.entity';
import { Projects } from './database/project.entity';
import { Notification } from './database/notification.entity';
import { DvfMutation } from './database/dvf.entity';
import { DpeEntity } from './database/dpe.entity';
import { Copropriete } from './database/copropriete.entity';
import { RplsLogement } from './database/rpls.entity';
import { LoyerCommune } from './database/loyer-commune.entity';
import { EncadrementLoyer } from './database/encadrement-loyer.entity';
import { AddokProxyMiddleware } from './api/addok.middleware';
import { AuthModule } from './auth/auth.module';
import { GeoServerProxyMiddleware } from './api/geoserver.middleware';
import { UserModule } from './user/user.module';
import { MapColorsModule } from './map-colors/map-colors.module';
import { NotificationModule } from './notification/notification.module';
import { FeedbackModule } from './feedback/feedback.module';
import { DvfModule } from './dvf/dvf.module';
import { DpeModule } from './dpe/dpe.module';
import { HabitatModule } from './habitat/habitat.module';
import { EnvironnementModule } from './environnement/environnement.module';
import { VerifiedUser } from './database/verified-users.entity';
import { MailModule } from './mail/mail.module';
import { UserStatistics } from './database/user-statistics.entity';
import { ResetPassword } from './database/reset-password.entity';
import { SearchHistory } from './database/search-history.entity';
import { Feedback } from './database/feedback.entity';
import { ProjectPlots } from './database/project-plots.entity';
import { ProjectsModule } from './projects/projects.module';
import { ProjectMembers } from './database/project-members.entity';
import { AiModule } from './ai/ai.module';
import { ComparisonsModule } from './comparisons/comparisons.module';
import { ProjectPlotComparison } from './database/project-plot-comparison.entity';
import { ProximiteModule } from './proximite/proximite.module';
import { ProjectDocuments } from './database/project-documents.entity';
import { ProjectAddress } from './database/project-address.entity';
import { JwtModule } from '@nestjs/jwt/dist/jwt.module';
import { ProjectInvite } from './database/project-invite.entity';
import { AutorisationsModule } from './autorisations/autorisations.module';
import { ProjectNotes } from './database/project-notes.entity';
import { NotesModule } from './notes/notes.module';
import { ProjectMilestones } from './database/project-milestones.entity';
import { MilestonesModule } from './milestones/milestones.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AnalyticsSession } from './database/analytics-session.entity';
import { AnalyticsStep } from './database/analytics-step.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: process.env.POSTGRES_PORT
        ? parseInt(process.env.POSTGRES_PORT, 10)
        : 5432,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DATABASE,
      entities: [
        User,
        SearchHistory,
        Projects,
        DvfMutation,
        DpeEntity,
        Copropriete,
        RplsLogement,
        LoyerCommune,
        EncadrementLoyer,
        Notification,
        VerifiedUser,
        ResetPassword,
        UserStatistics,
        Feedback,
        ProjectPlots,
        ProjectMembers,
        ProjectDocuments,
        ProjectInvite,
        ProjectPlotComparison,
        ProjectNotes,
        ProjectMilestones,
        ProjectAddress,
        AnalyticsSession,
        AnalyticsStep,
      ],
      synchronize: true,
    }),
    TypeOrmModule.forRoot({
      name: 'bdtopo',
      type: 'postgres',

      host: process.env.POSTGRES_HOST,

      port: process.env.POSTGRES_PORT
        ? parseInt(process.env.POSTGRES_PORT, 10)
        : 5432,

      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,

      database: process.env.BDTOPO_DATABASE ?? 'bdtopo',

      entities: [],
      synchronize: false,
    }),
    TypeOrmModule.forFeature([
      User,
      SearchHistory,
      Projects,
      DvfMutation,
      DpeEntity,
      Notification,
      VerifiedUser,
      ResetPassword,
      UserStatistics,
      Feedback,
      ProjectPlots,
      ProjectMembers,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      global: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
    TypeOrmModule.forFeature([
      User,
      SearchHistory,
      Projects,
      DvfMutation,
      DpeEntity,
      Notification,
      VerifiedUser,
      ResetPassword,
      UserStatistics,
      Feedback,
      ProjectPlots,
      ProjectMembers,
      ProjectDocuments,
      ProjectInvite,
    ]),
    AuthModule,
    UserModule,
    MapColorsModule,
    DvfModule,
    DpeModule,
    HabitatModule,
    EnvironnementModule,
    AutorisationsModule,
    NotificationModule,
    FeedbackModule,
    MailModule,
    ProjectsModule,
    AiModule,
    ComparisonsModule,
    NotesModule,
    MilestonesModule,
    ProximiteModule,
    AnalyticsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AddokProxyMiddleware).forRoutes('/addok');
    consumer.apply(GeoServerProxyMiddleware).forRoutes('/geoserver');
  }
}
