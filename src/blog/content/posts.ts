import type { BlogPost } from '../types'
import { cleanArchitectureLos } from './posts/articles/clean-architecture-los'
import { catalogDrivenDecisionEngine } from './posts/articles/catalog-driven-decision-engine'
import { comunicacionesApiCentralizada } from './posts/articles/comunicaciones-api-centralizada'
import { dualFrontendCleanArchitectureDotnet10 } from './posts/articles/dual-frontend-clean-architecture-dotnet-10'
import { domainExceptionProblemdetailsPipeline } from './posts/articles/domain-exception-problemdetails-pipeline'
import { dapperStoredProceduresWhyHow } from './posts/articles/dapper-stored-procedures-why-how'
import { apiVersioningTransparentContractEvolution } from './posts/articles/api-versioning-transparent-contract-evolution'
import { crossSystemOrchestrationWithoutCoupling } from './posts/articles/cross-system-orchestration-without-coupling'
import { inheritedOssFlutterModernization } from './posts/oss/inherited-oss-flutter-modernization'
import { flutterCrossPlatformAudioArchitecture } from './posts/oss/flutter-cross-platform-audio-architecture'
import { youtubeInnertubeApiResilience } from './posts/oss/youtube-innertube-api-resilience'
import { flutterBuildModernizationUpgradeMountain } from './posts/oss/flutter-build-modernization-upgrade-mountain'
import { android14BackgroundAudioModernization } from './posts/oss/android-14-background-audio-modernization'
import { botUbicaPruebaVida } from './posts/articles/bot-ubica-prueba-vida'
import { adversarialReviewMissedUserDefects } from './posts/articles/adversarial-review-missed-user-defects'
import { interfazUniformeAsimetriaSemantica } from './posts/articles/interfaz-uniforme-asimetria-semantica'
import { strictTddCommittedPlaywrightDriver } from './posts/articles/strict-tdd-committed-playwright-driver'
import { authorizationAttributeInvisibleToUnitTest } from './posts/articles/authorization-attribute-invisible-to-unit-test'
import { asyncLocalDoesNotFlowBack } from './posts/articles/asynclocal-does-not-flow-back'
import { channelBackgroundWorkerWithoutBroker } from './posts/articles/channel-background-worker-without-broker'
import { characterizationTestsBeforeRefactor } from './posts/articles/characterization-tests-before-refactor'
import { getdateVsSysdatetime } from './posts/articles/getdate-vs-sysdatetime'
import { inMemoryTestsLieAboutTransactions } from './posts/articles/inmemory-tests-lie-about-transactions'
import { interactiveFiguresInsteadOfSvg } from './posts/articles/interactive-figures-instead-of-svg'
import { redactionGrepMissesCamelCase } from './posts/articles/redaction-grep-misses-camelcase'
import { workaroundThatWorks } from './posts/essays/workaround-that-works'
import { aiBottleneckIsYourTests } from './posts/essays/ai-bottleneck-is-your-tests'
import { characterizeBeforeYouChange } from './posts/essays/characterize-before-you-change'
import { hypothesesByCostToRefute } from './posts/essays/hypotheses-by-cost-to-refute'
import { publishWhatYouMeasured } from './posts/essays/publish-what-you-measured'
import { reviewRoundsAreNotAUser } from './posts/essays/review-rounds-are-not-a-user'
import { giveTheAgentSomethingThatFails } from './posts/essays/give-the-agent-something-that-fails'
import { aiProposesTransactionDecides } from './posts/essays/ai-proposes-transaction-decides'
import { yourNextReaderIsAModel } from './posts/essays/your-next-reader-is-a-model'
import { theHarnessDecides } from './posts/essays/the-harness-decides'
import { agentMemoryIsCuration } from './posts/essays/agent-memory-is-curation'
import { contextIsABudget } from './posts/essays/context-is-a-budget'
import { toolsForAgents } from './posts/essays/tools-for-agents'
import { dotnetApi1Structure } from './posts/dotnet-api/dotnet-api-1-structure'
import { dotnetApi2LessCode } from './posts/dotnet-api/dotnet-api-2-less-code'
import { dotnetApi3Data } from './posts/dotnet-api/dotnet-api-3-data'
import { dotnetApi4Tests } from './posts/dotnet-api/dotnet-api-4-tests'
import { dotnetApi5Growing } from './posts/dotnet-api/dotnet-api-5-growing'
import { blazor1Structure } from './posts/blazor/blazor-1-structure'
import { blazor2LessCode } from './posts/blazor/blazor-2-less-code'
import { blazor3StateTabs } from './posts/blazor/blazor-3-state-tabs'
import { blazor4Auth } from './posts/blazor/blazor-4-auth'
import { blazor5Growing } from './posts/blazor/blazor-5-growing'
import { front1Map } from './posts/front/front-1-map'
import { front2LaravelFolders } from './posts/front/front-2-laravel-folders'
import { front3LaravelSplitViews } from './posts/front/front-3-laravel-split-views'
import { front4BlazorFolders } from './posts/front/front-4-blazor-folders'
import { front5BlazorSplitComponents } from './posts/front/front-5-blazor-split-components'
import { front6Imports } from './posts/front/front-6-imports'
import { front7Styles } from './posts/front/front-7-styles'
import { front8GiantView } from './posts/front/front-8-giant-view'
import { uiux1Task } from './posts/uiux/uiux-1-task'
import { uiux2Hierarchy } from './posts/uiux/uiux-2-hierarchy'
import { uiux3TypeColor } from './posts/uiux/uiux-3-type-color'
import { uiux4Forms } from './posts/uiux/uiux-4-forms'
import { uiux5Tables } from './posts/uiux/uiux-5-tables'
import { uiux6States } from './posts/uiux/uiux-6-states'
import { uiux7Navigation } from './posts/uiux/uiux-7-navigation'
import { uiux8Review } from './posts/uiux/uiux-8-review'

function calcReadingTime(text: string): number {
  const words = text.split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

// ═══════════════════════════════════════════════════════════════════════════════
// Blog posts — sorted is handled by BlogContext, NOT here (fixes bug #1).
// ═══════════════════════════════════════════════════════════════════════════════

export const blogPosts: BlogPost[] = [
  // One file each, in the folder of their group: ./posts/<group>/<id>.ts
  cleanArchitectureLos,
  catalogDrivenDecisionEngine,
  comunicacionesApiCentralizada,
  dualFrontendCleanArchitectureDotnet10,
  domainExceptionProblemdetailsPipeline,
  dapperStoredProceduresWhyHow,
  apiVersioningTransparentContractEvolution,
  crossSystemOrchestrationWithoutCoupling,
  inheritedOssFlutterModernization,
  flutterCrossPlatformAudioArchitecture,
  youtubeInnertubeApiResilience,
  flutterBuildModernizationUpgradeMountain,
  android14BackgroundAudioModernization,
  botUbicaPruebaVida,
  adversarialReviewMissedUserDefects,
  interfazUniformeAsimetriaSemantica,
  strictTddCommittedPlaywrightDriver,
  authorizationAttributeInvisibleToUnitTest,
  redactionGrepMissesCamelCase,
  channelBackgroundWorkerWithoutBroker,
  getdateVsSysdatetime,
  characterizationTestsBeforeRefactor,
  inMemoryTestsLieAboutTransactions,
  asyncLocalDoesNotFlowBack,
  interactiveFiguresInsteadOfSvg,
  // Courses (series): see ./posts/, in reading order
  front1Map,
  front2LaravelFolders,
  front3LaravelSplitViews,
  front4BlazorFolders,
  front5BlazorSplitComponents,
  front6Imports,
  front7Styles,
  front8GiantView,
  uiux1Task,
  uiux2Hierarchy,
  uiux3TypeColor,
  uiux4Forms,
  uiux5Tables,
  uiux6States,
  uiux7Navigation,
  uiux8Review,
  // Guides (series): see ./posts/, in reading order
  dotnetApi1Structure,
  dotnetApi2LessCode,
  dotnetApi3Data,
  dotnetApi4Tests,
  dotnetApi5Growing,
  blazor1Structure,
  blazor2LessCode,
  blazor3StateTabs,
  blazor4Auth,
  blazor5Growing,
  // Ensayos (category: ensayo): see ./posts/
  // Same-day posts keep array order after the date sort, so the newer batch goes first.
  reviewRoundsAreNotAUser,
  giveTheAgentSomethingThatFails,
  aiProposesTransactionDecides,
  yourNextReaderIsAModel,
  theHarnessDecides,
  agentMemoryIsCuration,
  contextIsABudget,
  toolsForAgents,
  workaroundThatWorks,
  aiBottleneckIsYourTests,
  characterizeBeforeYouChange,
  hypothesesByCostToRefute,
  publishWhatYouMeasured,
].map((post) => ({
  ...post,
  readingTime: calcReadingTime(post.content),
}))
