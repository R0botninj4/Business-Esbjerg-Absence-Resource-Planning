
export interface CalendarDay {
  id?: string;
  date?: string;
  name?: string;
  usesHolidayHours?: boolean;
  version?: number | string;
  createdAt?: string;
  createdBy?: string;
}

export interface ChangeWorkScheduleRequest {
  startDate?: string;
  days?: WorkScheduleDayRequest[];
}

export interface ColleagueCalendarCell {
  employeeId?: string;
  status?: string;
  startTime?: null | string;
  endTime?: null | string;
}

export interface ColleagueCalendarDay {
  date?: string;
  scheduledCount?: number | string;
  holidayCount?: number | string;
  otherAbsenceCount?: number | string;
  presentCount?: number | string;
  missingScheduleCount?: number | string;
  employees?: ColleagueCalendarCell[];
}

export interface ColleagueCalendarEmployee {
  id?: string;
  name?: string;
}

export interface ColleagueCalendarHoliday {
  id?: string;
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  dates?: string[];
}

export interface ColleagueCalendarResult {
  startDate?: string;
  endDate?: string;
  employees?: ColleagueCalendarEmployee[];
  holidays?: ColleagueCalendarHoliday[];
  days?: ColleagueCalendarDay[];
}

export interface CreateCalendarDayRequest {
  date?: string;
  name: string;
  usesHolidayHours: null | boolean;
}

export interface CreateEmployeeRequest {
  email: string;
  password: string;
  type?: EmploymentType;
  startDate?: string;
  endDate?: null | string;
  days?: null | WorkScheduleDayRequest[];
}

export interface CreateEmploymentRequest {
  type?: EmploymentType;
  startDate?: string;
  endDate?: null | string;
  days?: null | WorkScheduleDayRequest[];
}

export interface CreateHolidayRuleRequest {
  effectiveFrom?: string;
  settings: null | HolidayRuleSettings;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  role: string;
}

export interface CreateWorkScheduleRequest {
  startDate?: string;
  endDate?: null | string;
  days?: WorkScheduleDayRequest[];
}

export type DayOfWeek = number;

export interface Employment {
  id?: string;
  userId?: string;
  type?: EmploymentType;
  startDate?: string;
  endDate?: null | string;
}

export type EmploymentType = number;

export interface EndEmploymentRequest {
  endDate?: string;
}

export interface EndWorkScheduleRequest {
  endDate?: string;
}

export type HolidayAccount = number;

export interface HolidayAccountPeriod {
  earningStart?: string;
  earningEnd?: string;
  usageStart?: string;
  usageEnd?: string;
  transferDeadline?: string;
}

export interface HolidayAccrualDay {
  id?: string;
  accrualMonthId?: string;
  employmentId?: string;
  date?: string;
  account?: HolidayAccount;
  hours?: number | string;
  rawHours?: number | string;
  rawDays?: number | string;
  holidayRuleId?: string;
  workScheduleId?: string;
  earningStart?: string;
  earningEnd?: string;
  usageStart?: string;
  usageEnd?: string;
}

export interface HolidayAccrualResult {
  weeksOneToFiveHours?: number | string;
  sixthWeekHours?: number | string;
  isPosted?: boolean;
  days?: HolidayAccrualDay[];
}

export interface HolidayAdjustmentRequest {
  operationId?: string;
  accrualDayId?: string;
  date?: string;
  hours?: number | string;
  reason?: string;
}

export interface HolidayBalanceAdjustment {
  id?: string;
  userId?: string;
  operationId?: string;
  accrualDayId?: null | string;
  account?: HolidayAccount;
  earningStart?: string;
  earningEnd?: string;
  usageStart?: string;
  usageEnd?: string;
  date?: string;
  hours?: number | string;
  dayLength?: number | string;
  firstFourWeeksHours?: null | number | string;
  fifthWeekHours?: null | number | string;
  priorFirstFourWeeksEarnedDays?: null | number | string;
  weekSplitReference?: null | string;
  weekSplitRecordedAt?: null | string;
  weekSplitRecordedBy?: null | string;
  reason?: string;
  createdAt?: string;
  createdBy?: string;
}

export interface HolidayBalanceConversion {
  id?: string;
  userId?: string;
  workScheduleId?: string;
  previousScheduleId?: string;
  account?: HolidayAccount;
  earningStart?: string;
  earningEnd?: string;
  usageStart?: string;
  usageEnd?: string;
  date?: string;
  remainingDays?: number | string;
  beforeHours?: number | string;
  afterHours?: number | string;
  hours?: number | string;
  basisKey?: string;
  createdAt?: string;
}

export interface HolidayBalancePeriod {
  account?: HolidayAccount;
  earningStart?: string;
  earningEnd?: string;
  usageStart?: string;
  usageEnd?: string;
  postedHours?: number | string;
  expectedHours?: number | string;
  adjustmentHours?: number | string;
  transferInHours?: number | string;
  transferOutHours?: number | string;
  usedHours?: number | string;
  reservedHours?: number | string;
  hours?: number | string;
  conversionHours?: number | string;
  debtHours?: number | string;
  dayLength?: number | string;
}

export interface HolidayBalanceResult {
  date?: string;
  includesExpectedAccrual?: boolean;
  weeksOneToFiveHours?: number | string;
  sixthWeekHours?: number | string;
  weeksOneToFiveDebtHours?: number | string;
  sixthWeekDebtHours?: number | string;
  includesHolidayUsage?: boolean;
  includesScheduleConversions?: boolean;
  periods?: HolidayBalancePeriod[];
}

export interface HolidayDecisionInput {
  approve?: boolean;
  comment?: string;
}

export interface HolidayEmployerChangeInput {
  operationId?: string;
  action?: string;
  exceptionalCircumstancesConfirmed?: boolean;
  reason?: string;
  newStartDate?: null | string;
  newEndDate?: null | string;
}

export interface HolidayHoursDay {
  date?: string;
  hours?: number | string;
  description?: string;
  workScheduleId?: null | string;
  calendarDayId?: null | string;
}

export interface HolidayHoursResult {
  hours?: number | string;
  days?: HolidayHoursDay[];
}

export interface HolidayObstacle {
  id?: string;
  operationId?: string;
  userId?: string;
  requestId?: null | string;
  kind?: string;
  startDate?: string;
  endDate?: string;
  documentationReference?: string;
  status?: string;
  createdAt?: string;
  decidedAt?: null | string;
  decidedBy?: null | string;
  comment?: string;
}

export interface HolidayObstacleDay {
  id?: string;
  obstacleId?: string;
  usageId?: string;
  date?: string;
  hours?: number | string;
  holidayYearStart?: string;
  waitingDays?: number | string;
  isWaitingDay?: boolean;
  refundedHours?: number | string;
}

export interface HolidayObstacleInput {
  operationId?: string;
  requestId?: null | string;
  kind?: string;
  startDate?: string;
  endDate?: string;
  documentationReference?: string;
}

export interface HolidayObstacleResult {
  report?: HolidayObstacle;
  days?: HolidayObstacleDay[];
}

export interface HolidayOpeningBalanceRequest {
  operationId?: string;
  account?: HolidayAccount;
  hours?: number | string;
  earningStart?: string;
  earningEnd?: string;
  usageStart?: string;
  usageEnd?: string;
  reason?: string;
}

export interface HolidayRequestDay {
  id?: string;
  requestId?: string;
  date?: string;
  hours?: number | string;
  employmentId?: string;
  holidayRuleId?: string;
  workScheduleId?: null | string;
  calendarDayId?: null | string;
  description?: string;
  basis?: string;
}

export interface HolidayRequestInput {
  account?: HolidayAccount;
  startDate?: string;
  endDate?: string;
}

export interface HolidayRequestPreview {
  hours?: number | string;
  days?: HolidayRequestDay[];
  isMainHoliday?: boolean;
  noticeMonths?: number | string;
  earliestStartDate?: string;
  warnings?: string[];
}

export interface HolidayRequestResponse {
  id?: string;
  userId?: string;
  email?: string;
  account?: HolidayAccount;
  startDate?: string;
  endDate?: string;
  hours?: number | string;
  status?: string;
  createdAt?: string;
  withdrawnAt?: null | string;
  decidedAt?: null | string;
  decidedBy?: null | string;
  comment?: string;
  cancellationStatus?: string;
  cancellationRequestedAt?: null | string;
  cancellationDecidedAt?: null | string;
  cancellationDecidedBy?: null | string;
  cancellationComment?: string;
  employerChangeOperationId?: null | string;
  employerChangeAction?: string;
  employerChangeReason?: string;
  employerChangedAt?: null | string;
  employerChangedBy?: null | string;
  exceptionalCircumstancesConfirmed?: boolean;
  replacementRequestId?: null | string;
}

export interface HolidayRule {
  id?: string;
  name?: string;
  effectiveFrom?: string;
  version?: number | string;
  holidayDaysPerMonth?: number | string;
  holidayDaysPerYear?: null | number | string;
  sixthWeekHoursPerCalendarDay?: null | number | string;
  sixthWeekEnabled?: boolean;
  sixthWeekHoursPerMonth?: number | string;
  fullTimeHoursPerWeek?: number | string;
  maximumDebtDays?: number | string;
  allowTransfer?: boolean;
  maximumTransferDays?: number | string;
  nonTransferableHolidayDays?: number | string;
  sicknessWaitingDays?: number | string;
  periods?: null | HolidayRulePeriodSettings;
  createdAt?: string;
  createdBy?: string;
}

export interface HolidayRulePeriodSettings {
  holidayRuleId?: string;
  holidayEarningStartMonth?: number | string;
  holidayEarningStartDay?: number | string;
  holidayUsageStartMonth?: number | string;
  holidayUsageStartDay?: number | string;
  holidayUsageStartYearOffset?: number | string;
  holidayUsageEndMonth?: number | string;
  holidayUsageEndDay?: number | string;
  holidayUsageEndYearOffset?: number | string;
  sixthWeekEarningStartMonth?: number | string;
  sixthWeekEarningStartDay?: number | string;
  sixthWeekUsageStartMonth?: number | string;
  sixthWeekUsageStartDay?: number | string;
  sixthWeekUsageStartYearOffset?: number | string;
  sixthWeekUsageEndMonth?: number | string;
  sixthWeekUsageEndDay?: number | string;
  sixthWeekUsageEndYearOffset?: number | string;
  mainHolidayDays?: number | string;
  mainHolidayStartMonth?: number | string;
  mainHolidayStartDay?: number | string;
  mainHolidayEndMonth?: number | string;
  mainHolidayEndDay?: number | string;
  mainHolidayNoticeMonths?: number | string;
  otherHolidayNoticeMonths?: number | string;
  debtDeadlineMonth?: number | string;
  debtDeadlineDay?: number | string;
  holidayTransferDeadlineMonth?: number | string;
  holidayTransferDeadlineDay?: number | string;
  sixthWeekTransferDeadlineMonth?: number | string;
  sixthWeekTransferDeadlineDay?: number | string;
}

export interface HolidayRulePeriodsResult {
  weeksOneToFive?: HolidayAccountPeriod;
  sixthWeek?: HolidayAccountPeriod;
  sixthWeekEnabled?: boolean;
  mainHolidayStart?: string;
  mainHolidayEnd?: string;
  debtDeadline?: string;
}

export interface HolidayRuleSettings {
  sicknessWaitingDays?: number | string;
  nonTransferableHolidayDays?: number | string;
  name: string;
  holidayDaysPerMonth: number | string;
  holidayDaysPerYear: number | string;
  sixthWeekHoursPerCalendarDay: number | string;
  sixthWeekEnabled: boolean;
  sixthWeekHoursPerMonth: number | string;
  fullTimeHoursPerWeek: number | string;
  maximumDebtDays: number | string;
  allowTransfer: boolean;
  maximumTransferDays: number | string;
  holidayEarningStartMonth: number | string;
  holidayEarningStartDay: number | string;
  holidayUsageStartMonth: number | string;
  holidayUsageStartDay: number | string;
  holidayUsageStartYearOffset: number | string;
  holidayUsageEndMonth: number | string;
  holidayUsageEndDay: number | string;
  holidayUsageEndYearOffset: number | string;
  sixthWeekEarningStartMonth: number | string;
  sixthWeekEarningStartDay: number | string;
  sixthWeekUsageStartMonth: number | string;
  sixthWeekUsageStartDay: number | string;
  sixthWeekUsageStartYearOffset: number | string;
  sixthWeekUsageEndMonth: number | string;
  sixthWeekUsageEndDay: number | string;
  sixthWeekUsageEndYearOffset: number | string;
  mainHolidayDays: number | string;
  mainHolidayStartMonth: number | string;
  mainHolidayStartDay: number | string;
  mainHolidayEndMonth: number | string;
  mainHolidayEndDay: number | string;
  mainHolidayNoticeMonths: number | string;
  otherHolidayNoticeMonths: number | string;
  debtDeadlineMonth: number | string;
  debtDeadlineDay: number | string;
  holidayTransferDeadlineMonth: number | string;
  holidayTransferDeadlineDay: number | string;
  sixthWeekTransferDeadlineMonth: number | string;
  sixthWeekTransferDeadlineDay: number | string;
}

export interface HolidayTimeBasisPeriod {
  balance?: HolidayBalancePeriod;
  expiryDate?: string;
  remainingDays?: number | string;
  isExpired?: boolean;
  requiresAttention?: boolean;
  attentionReasons?: string[];
  employmentEndDates?: string[];
  obstacleIds?: string[];
  ruleIds?: string[];
  transfers?: HolidayTransfer[];
  hasSeparateWeekBalances?: boolean;
  weekSplitUnavailableReason?: null | string;
  missingWeekSplitAdjustmentIds?: string[];
  weekSplitMethod?: null | string;
  firstFourWeeksDays?: null | number | string;
  fifthWeekDays?: null | number | string;
  sixthWeekDays?: null | number | string;
  firstFourWeeksHours?: null | number | string;
  fifthWeekHours?: null | number | string;
}

export interface HolidayTimeBasisResult {
  userId?: string;
  date?: string;
  periods?: HolidayTimeBasisPeriod[];
}

export interface HolidayTransfer {
  id?: string;
  operationId?: string;
  userId?: string;
  accrualDayId?: string;
  ruleId?: string;
  account?: HolidayAccount;
  earningStart?: string;
  earningEnd?: string;
  sourceUsageStart?: string;
  sourceUsageEnd?: string;
  targetUsageStart?: string;
  targetUsageEnd?: string;
  deadline?: string;
  hours?: number | string;
  days?: number | string;
  dayLength?: number | string;
  debitDate?: null | string;
  effectiveDate?: null | string;
  status?: string;
  agreementReference?: string;
  comment?: string;
  createdAt?: string;
  decidedAt?: null | string;
  decidedBy?: null | string;
}

export interface HolidayTransferDecisionInput {
  approve?: boolean;
  agreementReference?: string;
  comment?: string;
}

export interface HolidayTransferInput {
  operationId?: string;
  accrualDayId?: string;
  hours?: number | string;
}

export interface HolidayTransferOptions {
  allowTransfer?: boolean;
  maximumTransferDays?: number | string;
  sources?: HolidayTransferSource[];
}

export interface HolidayTransferSource {
  accrualDayId?: string;
  account?: HolidayAccount;
  earningStart?: string;
  earningEnd?: string;
  usageEnd?: string;
  remainingHours?: number | string;
}

export interface HolidayWeekSplitRequest {
  firstFourWeeksHours?: number | string;
  fifthWeekHours?: number | string;
  priorFirstFourWeeksEarnedDays?: null | number | string;
  reference?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface MainHolidayBooking {
  requestId?: string;
  startDate?: string;
  endDate?: string;
  windowStart?: string;
  windowEnd?: string;
  requiredDays?: number | string;
  cancellationPending?: boolean;
}

export interface MainHolidayOverview {
  year?: number | string;
  missingHistoryCount?: number | string;
  approved?: MainHolidayBooking[];
  pending?: MainHolidayBooking[];
}

export interface ProblemDetails {
  type?: null | string;
  title?: null | string;
  status?: null | number | string;
  detail?: null | string;
  instance?: null | string;
}

export interface UpdateUserRequest {
  email: string;
  role: string;
}

export interface UserInfo {
  id: string;
  email: string;
  role: string;
}

export interface UserResponse {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface WorkSchedule {
  id?: string;
  employmentId?: string;
  startDate?: string;
  endDate?: null | string;
}

export interface WorkScheduleDay {
  id?: string;
  workScheduleId?: string;
  day?: DayOfWeek;
  isDayOff?: boolean;
  startTime?: null | string;
  endTime?: null | string;
}

export interface WorkScheduleDayRequest {
  day?: DayOfWeek;
  isDayOff?: boolean;
  startTime?: null | string;
  endTime?: null | string;
}

export type QueryParamsType = Record<string | number, any>;
export type ResponseFormat = keyof Omit<Body, "body" | "bodyUsed">;

export interface FullRequestParams extends Omit<RequestInit, "body"> {
  secure?: boolean;
  path: string;
  type?: ContentType;
  query?: QueryParamsType;
  format?: ResponseFormat;
  body?: unknown;
  baseUrl?: string;
  cancelToken?: CancelToken;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown> {
  baseUrl?: string;
  baseApiParams?: Omit<RequestParams, "baseUrl" | "cancelToken" | "signal">;
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<RequestParams | void> | RequestParams | void;
  customFetch?: typeof fetch;
}

export interface HttpResponse<D extends unknown, E extends unknown = unknown>
  extends Response {
  data: D;
  error: E;
}

type CancelToken = Symbol | string | number;

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public baseUrl: string = "http://localhost:5160/";
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private abortControllers = new Map<CancelToken, AbortController>();
  private customFetch = (...fetchParams: Parameters<typeof fetch>) =>
    fetch(...fetchParams);

  private baseApiParams: RequestParams = {
    credentials: "same-origin",
    headers: {},
    redirect: "follow",
    referrerPolicy: "no-referrer",
  };

  constructor(apiConfig: ApiConfig<SecurityDataType> = {}) {
    Object.assign(this, apiConfig);
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected encodeQueryParam(key: string, value: any) {
    const encodedKey = encodeURIComponent(key);
    return `${encodedKey}=${encodeURIComponent(typeof value === "number" ? value : `${value}`)}`;
  }

  protected addQueryParam(query: QueryParamsType, key: string) {
    return this.encodeQueryParam(key, query[key]);
  }

  protected addArrayQueryParam(query: QueryParamsType, key: string) {
    const value = query[key];
    return value.map((v: any) => this.encodeQueryParam(key, v)).join("&");
  }

  protected toQueryString(rawQuery?: QueryParamsType): string {
    const query = rawQuery || {};
    const keys = Object.keys(query).filter(
      (key) => "undefined" !== typeof query[key],
    );
    return keys
      .map((key) =>
        Array.isArray(query[key])
          ? this.addArrayQueryParam(query, key)
          : this.addQueryParam(query, key),
      )
      .join("&");
  }

  protected addQueryParams(rawQuery?: QueryParamsType): string {
    const queryString = this.toQueryString(rawQuery);
    return queryString ? `?${queryString}` : "";
  }

  private contentFormatters: Record<ContentType, (input: any) => any> = {
    [ContentType.Json]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.JsonApi]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.Text]: (input: any) =>
      input !== null && typeof input !== "string"
        ? JSON.stringify(input)
        : input,
    [ContentType.FormData]: (input: any) => {
      if (input instanceof FormData) {
        return input;
      }

      return Object.keys(input || {}).reduce((formData, key) => {
        const property = input[key];
        formData.append(
          key,
          property instanceof Blob
            ? property
            : typeof property === "object" && property !== null
              ? JSON.stringify(property)
              : `${property}`,
        );
        return formData;
      }, new FormData());
    },
    [ContentType.UrlEncoded]: (input: any) => this.toQueryString(input),
  };

  protected mergeRequestParams(
    params1: RequestParams,
    params2?: RequestParams,
  ): RequestParams {
    return {
      ...this.baseApiParams,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...(this.baseApiParams.headers || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected createAbortSignal = (
    cancelToken: CancelToken,
  ): AbortSignal | undefined => {
    if (this.abortControllers.has(cancelToken)) {
      const abortController = this.abortControllers.get(cancelToken);
      if (abortController) {
        return abortController.signal;
      }
      return void 0;
    }

    const abortController = new AbortController();
    this.abortControllers.set(cancelToken, abortController);
    return abortController.signal;
  };

  public abortRequest = (cancelToken: CancelToken) => {
    const abortController = this.abortControllers.get(cancelToken);

    if (abortController) {
      abortController.abort();
      this.abortControllers.delete(cancelToken);
    }
  };

  public request = async <T = any, E = any>({
    body,
    secure,
    path,
    type,
    query,
    format,
    baseUrl,
    cancelToken,
    ...params
  }: FullRequestParams): Promise<T> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.baseApiParams.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const queryString = query && this.toQueryString(query);
    const payloadFormatter = this.contentFormatters[type || ContentType.Json];
    const responseFormat = format || requestParams.format;

    return this.customFetch(
      `${baseUrl || this.baseUrl || ""}${path}${queryString ? `?${queryString}` : ""}`,
      {
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type && type !== ContentType.FormData
            ? { "Content-Type": type }
            : {}),
        },
        signal:
          (cancelToken
            ? this.createAbortSignal(cancelToken)
            : requestParams.signal) || null,
        body:
          typeof body === "undefined" || body === null
            ? null
            : payloadFormatter(body),
      },
    ).then(async (response) => {
      const r = response as HttpResponse<T, E>;
      r.data = null as unknown as T;
      r.error = null as unknown as E;

      const responseToParse = responseFormat ? response.clone() : response;
      const data = !responseFormat
        ? r
        : await responseToParse[responseFormat]()
            .then((data) => {
              if (r.ok) {
                r.data = data;
              } else {
                r.error = data;
              }
              return r;
            })
            .catch((e) => {
              r.error = e;
              return r;
            });

      if (cancelToken) {
        this.abortControllers.delete(cancelToken);
      }

      if (!response.ok) throw data;
      return data.data;
    });
  };
}

export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  health = {
    healthList: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/health`,
        method: "GET",
        ...params,
      }),
  };
  api = {
    authLoginCreate: (data: LoginRequest, params: RequestParams = {}) =>
      this.request<UserInfo, ProblemDetails>({
        path: `/api/auth/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    authLogoutCreate: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/auth/logout`,
        method: "POST",
        ...params,
      }),

    authMeList: (params: RequestParams = {}) =>
      this.request<UserInfo, ProblemDetails>({
        path: `/api/auth/me`,
        method: "GET",
        format: "json",
        ...params,
      }),

    calendarDaysList: (params: RequestParams = {}) =>
      this.request<CalendarDay[], any>({
        path: `/api/calendar-days`,
        method: "GET",
        format: "json",
        ...params,
      }),

    calendarDaysCreate: (
      data: CreateCalendarDayRequest,
      params: RequestParams = {},
    ) =>
      this.request<CalendarDay, ProblemDetails>({
        path: `/api/calendar-days`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    colleagueCalendarList: (
      query?: {
        startDate?: string;
        endDate?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ColleagueCalendarResult, any>({
        path: `/api/colleague-calendar`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    employeesList: (params: RequestParams = {}) =>
      this.request<UserResponse[], any>({
        path: `/api/employees`,
        method: "GET",
        format: "json",
        ...params,
      }),

    employeesCreate: (
      data: CreateEmployeeRequest,
      params: RequestParams = {},
    ) =>
      this.request<UserResponse, any>({
        path: `/api/employees`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    usersEmploymentsList: (userId: string, params: RequestParams = {}) =>
      this.request<Employment[], any>({
        path: `/api/users/${userId}/employments`,
        method: "GET",
        format: "json",
        ...params,
      }),

    usersEmploymentsCreate: (
      userId: string,
      data: CreateEmploymentRequest,
      params: RequestParams = {},
    ) =>
      this.request<Employment, ProblemDetails>({
        path: `/api/users/${userId}/employments`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    usersEmploymentsEndPartialUpdate: (
      userId: string,
      employmentId: string,
      data: EndEmploymentRequest,
      params: RequestParams = {},
    ) =>
      this.request<void, ProblemDetails>({
        path: `/api/users/${userId}/employments/${employmentId}/end`,
        method: "PATCH",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    usersHolidayAccrualList: (
      userId: string,
      query?: {
        year?: number | string;
        month?: number | string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayAccrualResult, any>({
        path: `/api/users/${userId}/holiday-accrual`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    usersHolidayAccrualCreate: (
      userId: string,
      query?: {
        year?: number | string;
        month?: number | string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayAccrualResult, any>({
        path: `/api/users/${userId}/holiday-accrual`,
        method: "POST",
        query: query,
        format: "json",
        ...params,
      }),

    usersHolidayAccrualForecastList: (
      userId: string,
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayAccrualResult, any>({
        path: `/api/users/${userId}/holiday-accrual/forecast`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    usersHolidayBalancesTimeBasisList: (
      userId: string,
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayTimeBasisResult, any>({
        path: `/api/users/${userId}/holiday-balances/time-basis`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    usersHolidayBalancesList: (
      userId: string,
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceResult, any>({
        path: `/api/users/${userId}/holiday-balances`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    usersHolidayBalancesForecastList: (
      userId: string,
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceResult, any>({
        path: `/api/users/${userId}/holiday-balances/forecast`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    usersHolidayBalancesReconcileCreate: (
      userId: string,
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceResult, any>({
        path: `/api/users/${userId}/holiday-balances/reconcile`,
        method: "POST",
        format: "json",
        ...params,
      }),

    usersHolidayBalancesConversionsList: (
      userId: string,
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceConversion[], any>({
        path: `/api/users/${userId}/holiday-balances/conversions`,
        method: "GET",
        format: "json",
        ...params,
      }),

    usersHolidayBalancesAdjustmentsList: (
      userId: string,
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceAdjustment[], any>({
        path: `/api/users/${userId}/holiday-balances/adjustments`,
        method: "GET",
        format: "json",
        ...params,
      }),

    usersHolidayBalancesAdjustmentsCreate: (
      userId: string,
      data: HolidayAdjustmentRequest,
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceAdjustment, any>({
        path: `/api/users/${userId}/holiday-balances/adjustments`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    usersHolidayBalancesAdjustmentsWeekSplitCreate: (
      userId: string,
      adjustmentId: string,
      data: HolidayWeekSplitRequest,
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceAdjustment, any>({
        path: `/api/users/${userId}/holiday-balances/adjustments/${adjustmentId}/week-split`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    usersHolidayBalancesOpeningBalancesCreate: (
      userId: string,
      data: HolidayOpeningBalanceRequest,
      params: RequestParams = {},
    ) =>
      this.request<HolidayBalanceAdjustment, any>({
        path: `/api/users/${userId}/holiday-balances/opening-balances`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    employmentsHolidayHoursList: (
      employmentId: string,
      query?: {
        startDate?: string;
        endDate?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayHoursResult, ProblemDetails>({
        path: `/api/employments/${employmentId}/holiday-hours`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    holidayObstaclesList: (params: RequestParams = {}) =>
      this.request<HolidayObstacle[], any>({
        path: `/api/holiday-obstacles`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayObstaclesCreate: (
      data: HolidayObstacleInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayObstacle, any>({
        path: `/api/holiday-obstacles`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayObstaclesDetail: (id: string, params: RequestParams = {}) =>
      this.request<HolidayObstacleResult, any>({
        path: `/api/holiday-obstacles/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayObstaclesDecisionCreate: (
      id: string,
      data: HolidayDecisionInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayObstacle, any>({
        path: `/api/holiday-obstacles/${id}/decision`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRequestsList: (params: RequestParams = {}) =>
      this.request<HolidayRequestResponse[], any>({
        path: `/api/holiday-requests`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRequestsCreate: (
      data: HolidayRequestInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequestResponse, any>({
        path: `/api/holiday-requests`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRequestsPendingList: (params: RequestParams = {}) =>
      this.request<HolidayRequestResponse[], any>({
        path: `/api/holiday-requests/pending`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRequestsMainHolidayList: (
      query?: {
        year?: number | string;
      },
      params: RequestParams = {},
    ) =>
      this.request<MainHolidayOverview, any>({
        path: `/api/holiday-requests/main-holiday`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    holidayRequestsReviewList: (params: RequestParams = {}) =>
      this.request<HolidayRequestResponse[], any>({
        path: `/api/holiday-requests/review`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRequestsDetail: (id: string, params: RequestParams = {}) =>
      this.request<HolidayRequestResponse, any>({
        path: `/api/holiday-requests/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRequestsDelete: (id: string, params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/holiday-requests/${id}`,
        method: "DELETE",
        ...params,
      }),

    holidayRequestsDaysList: (id: string, params: RequestParams = {}) =>
      this.request<HolidayRequestDay[], any>({
        path: `/api/holiday-requests/${id}/days`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRequestsDecisionCreate: (
      id: string,
      data: HolidayDecisionInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequestResponse, any>({
        path: `/api/holiday-requests/${id}/decision`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRequestsEmployerChangeCreate: (
      id: string,
      data: HolidayEmployerChangeInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequestResponse, any>({
        path: `/api/holiday-requests/${id}/employer-change`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRequestsPreviewCreate: (
      data: HolidayRequestInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequestPreview, any>({
        path: `/api/holiday-requests/preview`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRequestsCancellationCreate: (
      id: string,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequestResponse, any>({
        path: `/api/holiday-requests/${id}/cancellation`,
        method: "POST",
        format: "json",
        ...params,
      }),

    holidayRequestsCancellationDecisionCreate: (
      id: string,
      data: HolidayDecisionInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequestResponse, any>({
        path: `/api/holiday-requests/${id}/cancellation/decision`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRulesList: (params: RequestParams = {}) =>
      this.request<HolidayRule[], any>({
        path: `/api/holiday-rules`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRulesCreate: (
      data: CreateHolidayRuleRequest,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRule, ProblemDetails>({
        path: `/api/holiday-rules`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayRulesDetail: (id: string, params: RequestParams = {}) =>
      this.request<HolidayRule, any>({
        path: `/api/holiday-rules/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRulesPresetsList: (params: RequestParams = {}) =>
      this.request<HolidayRuleSettings[], any>({
        path: `/api/holiday-rules/presets`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayRulesPeriodsList: (
      id: string,
      query?: {
        earningYear?: number | string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayRulePeriodsResult, any>({
        path: `/api/holiday-rules/${id}/periods`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    holidayRulesForDateList: (
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<HolidayRule, any>({
        path: `/api/holiday-rules/for-date`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    holidayTransfersList: (params: RequestParams = {}) =>
      this.request<HolidayTransfer[], any>({
        path: `/api/holiday-transfers`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayTransfersCreate: (
      data: HolidayTransferInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayTransfer, any>({
        path: `/api/holiday-transfers`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    holidayTransfersDetail: (id: string, params: RequestParams = {}) =>
      this.request<HolidayTransfer, any>({
        path: `/api/holiday-transfers/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayTransfersOptionsList: (params: RequestParams = {}) =>
      this.request<HolidayTransferOptions, any>({
        path: `/api/holiday-transfers/options`,
        method: "GET",
        format: "json",
        ...params,
      }),

    holidayTransfersDecisionCreate: (
      id: string,
      data: HolidayTransferDecisionInput,
      params: RequestParams = {},
    ) =>
      this.request<HolidayTransfer, any>({
        path: `/api/holiday-transfers/${id}/decision`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    usersList: (params: RequestParams = {}) =>
      this.request<UserResponse[], any>({
        path: `/api/users`,
        method: "GET",
        format: "json",
        ...params,
      }),

    usersCreate: (data: CreateUserRequest, params: RequestParams = {}) =>
      this.request<UserResponse, any>({
        path: `/api/users`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    usersDetail: (id: string, params: RequestParams = {}) =>
      this.request<UserResponse, any>({
        path: `/api/users/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    usersUpdate: (
      id: string,
      data: UpdateUserRequest,
      params: RequestParams = {},
    ) =>
      this.request<void, any>({
        path: `/api/users/${id}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    usersDelete: (id: string, params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/users/${id}`,
        method: "DELETE",
        ...params,
      }),

    usersReactivateCreate: (id: string, params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/users/${id}/reactivate`,
        method: "POST",
        ...params,
      }),

    employmentsWorkSchedulesList: (
      employmentId: string,
      params: RequestParams = {},
    ) =>
      this.request<WorkSchedule[], any>({
        path: `/api/employments/${employmentId}/work-schedules`,
        method: "GET",
        format: "json",
        ...params,
      }),

    employmentsWorkSchedulesCreate: (
      employmentId: string,
      data: CreateWorkScheduleRequest,
      params: RequestParams = {},
    ) =>
      this.request<WorkSchedule, ProblemDetails>({
        path: `/api/employments/${employmentId}/work-schedules`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    employmentsWorkSchedulesForDateList: (
      employmentId: string,
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<WorkSchedule, ProblemDetails>({
        path: `/api/employments/${employmentId}/work-schedules/for-date`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    employmentsWorkSchedulesDaysList: (
      employmentId: string,
      workScheduleId: string,
      params: RequestParams = {},
    ) =>
      this.request<WorkScheduleDay[], any>({
        path: `/api/employments/${employmentId}/work-schedules/${workScheduleId}/days`,
        method: "GET",
        format: "json",
        ...params,
      }),

    employmentsWorkSchedulesEndPartialUpdate: (
      employmentId: string,
      workScheduleId: string,
      data: EndWorkScheduleRequest,
      params: RequestParams = {},
    ) =>
      this.request<void, ProblemDetails>({
        path: `/api/employments/${employmentId}/work-schedules/${workScheduleId}/end`,
        method: "PATCH",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    employmentsWorkSchedulesUpdate: (
      employmentId: string,
      workScheduleId: string,
      data: ChangeWorkScheduleRequest,
      params: RequestParams = {},
    ) =>
      this.request<WorkSchedule, ProblemDetails>({
        path: `/api/employments/${employmentId}/work-schedules/${workScheduleId}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
