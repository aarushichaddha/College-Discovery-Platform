const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "College Discovery Platform API",
    version: "1.0.0",
    description:
      "REST API for the College Discovery & Comparison Platform. Enables students to search, compare, predict admissions, review, and discuss colleges.",
    contact: {
      name: "College Discovery Team",
    },
  },
  servers: [
    {
      url: "{protocol}://{host}",
      variables: {
        protocol: { default: "http", enum: ["http", "https"] },
        host: { default: "localhost:3000" },
      },
    },
  ],
  tags: [
    { name: "Colleges", description: "College search, detail, compare, and filter endpoints" },
    { name: "Predictor", description: "Admission probability predictor" },
    { name: "Reviews", description: "College reviews" },
    { name: "Q&A", description: "Questions and Answers" },
    { name: "Votes", description: "Answer voting" },
    { name: "Auth", description: "Authentication and registration" },
    { name: "User", description: "User saved items" },
  ],
  paths: {
    "/api/colleges": {
      get: {
        tags: ["Colleges"],
        summary: "Search & list colleges",
        description: "Search colleges with full-text search, filtering, sorting, and pagination.",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" }, description: "Search term (college name, city, state)" },
          { name: "city", in: "query", schema: { type: "string" }, description: "Filter by city" },
          { name: "state", in: "query", schema: { type: "string" }, description: "Filter by state" },
          { name: "type", in: "query", schema: { type: "string", enum: ["GOVERNMENT", "PRIVATE", "DEEMED", "IIT", "NIT", "IIIT"] }, description: "Filter by college type" },
          { name: "examAccepted", in: "query", schema: { type: "string" }, description: "Filter by entrance exam accepted" },
          { name: "feeMin", in: "query", schema: { type: "number" }, description: "Minimum annual fee (INR)" },
          { name: "feeMax", in: "query", schema: { type: "number" }, description: "Maximum annual fee (INR)" },
          { name: "ratingMin", in: "query", schema: { type: "number", minimum: 0, maximum: 5 }, description: "Minimum average rating" },
          { name: "sortBy", in: "query", schema: { type: "string", enum: ["name", "rating", "fees", "established"] }, description: "Sort field" },
          { name: "sortOrder", in: "query", schema: { type: "string", enum: ["asc", "desc"] }, description: "Sort direction" },
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Page number" },
          { name: "limit", in: "query", schema: { type: "integer", default: 12, maximum: 50 }, description: "Results per page" },
        ],
        responses: {
          "200": {
            description: "Paginated list of colleges",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/CollegeListItem" },
                    },
                    pagination: { $ref: "#/components/schemas/Pagination" },
                  },
                },
              },
            },
          },
          "422": { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/api/colleges/{slug}": {
      get: {
        tags: ["Colleges"],
        summary: "Get college details",
        description: "Returns full college details including courses and placement history.",
        parameters: [
          { name: "slug", in: "path", required: true, schema: { type: "string" }, description: "College URL slug" },
        ],
        responses: {
          "200": {
            description: "College details",
            content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/CollegeDetail" } } } } },
          },
          "404": { description: "College not found", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/api/colleges/compare": {
      get: {
        tags: ["Colleges"],
        summary: "Compare colleges",
        description: "Returns side-by-side comparison data for 2-4 colleges.",
        parameters: [
          { name: "ids", in: "query", required: true, schema: { type: "string" }, description: "Comma-separated college IDs (2-4)" },
        ],
        responses: {
          "200": {
            description: "Comparison data",
            content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { type: "array", items: { $ref: "#/components/schemas/CompareCollege" } } } } } },
          },
          "400": { description: "Invalid parameters", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/api/colleges/filters": {
      get: {
        tags: ["Colleges"],
        summary: "Get filter options",
        description: "Returns distinct values for cities, states, types, and exams for populating filter dropdowns.",
        responses: {
          "200": {
            description: "Filter options",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    data: {
                      type: "object",
                      properties: {
                        cities: { type: "array", items: { type: "string" } },
                        states: { type: "array", items: { type: "string" } },
                        types: { type: "array", items: { type: "string" } },
                        exams: { type: "array", items: { type: "string" } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/predictor": {
      post: {
        tags: ["Predictor"],
        summary: "Predict admission probability",
        description: "Predicts college admission probability based on exam rank and category. Classifies into HIGH, MEDIUM, LOW tiers.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PredictorInput" },
              example: { exam: "JEE Main", rank: 15000, category: "General", gender: "Gender-Neutral" },
            },
          },
        },
        responses: {
          "200": {
            description: "Prediction results",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    data: { $ref: "#/components/schemas/PredictorResponse" },
                  },
                },
                example: {
                  success: true,
                  data: {
                    exam: "JEE Main",
                    rank: 15000,
                    category: "General",
                    highProbability: [{ collegeName: "NIT Durgapur", collegeSlug: "nit-durgapur", courseName: "B.Tech Mechanical", closingRank: 20000, openingRank: 12000, year: 2025, probability: "HIGH" }],
                    mediumProbability: [],
                    lowProbability: [],
                    totalResults: 1,
                  },
                },
              },
            },
          },
          "422": { description: "Validation error" },
        },
      },
    },
    "/api/reviews": {
      get: {
        tags: ["Reviews"],
        summary: "Get reviews for a college",
        parameters: [
          { name: "collegeId", in: "query", required: true, schema: { type: "string" }, description: "College CUID" },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 } },
        ],
        responses: {
          "200": { description: "Paginated reviews" },
          "400": { description: "Missing collegeId" },
        },
      },
      post: {
        tags: ["Reviews"],
        summary: "Create a review",
        description: "Submit a review for a college. One review per user per college. Requires authentication.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateReviewInput" },
              example: { collegeId: "clxyz123", rating: 4.5, title: "Great campus life", content: "The campus has excellent infrastructure and the faculty is very supportive." },
            },
          },
        },
        responses: {
          "201": { description: "Review created" },
          "401": { description: "Authentication required" },
          "409": { description: "User already reviewed this college" },
          "422": { description: "Validation error" },
        },
      },
    },
    "/api/questions": {
      get: {
        tags: ["Q&A"],
        summary: "Get questions for a college",
        parameters: [
          { name: "collegeId", in: "query", required: true, schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 } },
        ],
        responses: { "200": { description: "Paginated questions" } },
      },
      post: {
        tags: ["Q&A"],
        summary: "Ask a question",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateQuestionInput" },
              example: { collegeId: "clxyz123", title: "How is the placement in CS department?", body: "I want to know about the recent placement statistics and top recruiters for Computer Science." },
            },
          },
        },
        responses: {
          "201": { description: "Question created" },
          "401": { description: "Authentication required" },
        },
      },
    },
    "/api/questions/{id}": {
      get: {
        tags: ["Q&A"],
        summary: "Get question with answers",
        description: "Returns question details with all answers, vote scores, and the current user's vote on each answer.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "Question with answers" },
          "404": { description: "Question not found" },
        },
      },
    },
    "/api/answers": {
      post: {
        tags: ["Q&A"],
        summary: "Post an answer",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateAnswerInput" },
              example: { questionId: "clxyz456", body: "The placements have been excellent with an average package of 12 LPA." },
            },
          },
        },
        responses: {
          "201": { description: "Answer created" },
          "401": { description: "Authentication required" },
        },
      },
    },
    "/api/votes": {
      post: {
        tags: ["Votes"],
        summary: "Upvote or downvote an answer",
        description: "Toggle voting: voting same value again removes the vote. Voting opposite value flips it.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateVoteInput" },
              example: { answerId: "clxyz789", value: 1 },
            },
          },
        },
        responses: {
          "200": {
            description: "Vote result",
            content: {
              "application/json": {
                example: { success: true, data: { voteScore: 5, userVote: 1 } },
              },
            },
          },
          "401": { description: "Authentication required" },
        },
      },
    },
    "/api/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SignUpInput" },
              example: { name: "Rahul Sharma", email: "rahul@example.com", password: "SecurePass1" },
            },
          },
        },
        responses: {
          "201": { description: "User created", content: { "application/json": { example: { success: true, data: { id: "clxyz000", name: "Rahul Sharma", email: "rahul@example.com" } } } } },
          "422": { description: "Validation error" },
        },
      },
    },
    "/api/user/saved": {
      get: {
        tags: ["User"],
        summary: "Get saved colleges",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "List of saved colleges" }, "401": { description: "Authentication required" } },
      },
      post: {
        tags: ["User"],
        summary: "Save a college",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { collegeId: "clxyz123" } } } },
        responses: { "201": { description: "College saved" }, "409": { description: "Already saved" } },
      },
      delete: {
        tags: ["User"],
        summary: "Unsave a college",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { collegeId: "clxyz123" } } } },
        responses: { "200": { description: "College removed from saved" } },
      },
    },
    "/api/user/comparisons": {
      get: {
        tags: ["User"],
        summary: "Get saved comparisons",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "List of saved comparisons" } },
      },
      post: {
        tags: ["User"],
        summary: "Save a comparison",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { collegeIds: ["id1", "id2", "id3"], label: "My Top 3 NITs" } } } },
        responses: { "201": { description: "Comparison saved" } },
      },
      delete: {
        tags: ["User"],
        summary: "Delete a saved comparison",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "query", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Comparison deleted" } },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "NextAuth.js session token. Login via /api/auth/signin to obtain.",
      },
    },
    schemas: {
      Pagination: {
        type: "object",
        properties: {
          page: { type: "integer" },
          limit: { type: "integer" },
          total: { type: "integer" },
          totalPages: { type: "integer" },
          hasNext: { type: "boolean" },
          hasPrev: { type: "boolean" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          error: { type: "string", example: "Validation failed: rating: Required" },
        },
      },
      CollegeListItem: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", example: "IIT Bombay" },
          slug: { type: "string", example: "iit-bombay" },
          city: { type: "string", example: "Mumbai" },
          state: { type: "string", example: "Maharashtra" },
          type: { type: "string", example: "IIT" },
          established: { type: "integer", example: 1958 },
          logoUrl: { type: "string", nullable: true },
          avgRating: { type: "number", example: 4.7 },
          reviewCount: { type: "integer", example: 128 },
          topCourses: { type: "array", items: { type: "object", properties: { name: { type: "string" }, fees: { type: "number" } } } },
          latestPlacement: {
            type: "object",
            nullable: true,
            properties: { avgPackage: { type: "number" }, highestPackage: { type: "number" }, placementRate: { type: "number" } },
          },
        },
      },
      CollegeDetail: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          slug: { type: "string" },
          city: { type: "string" },
          state: { type: "string" },
          type: { type: "string" },
          established: { type: "integer", nullable: true },
          description: { type: "string", nullable: true },
          logoUrl: { type: "string", nullable: true },
          coverUrl: { type: "string", nullable: true },
          website: { type: "string", nullable: true },
          avgRating: { type: "number" },
          reviewCount: { type: "integer" },
          courses: { type: "array", items: { $ref: "#/components/schemas/CourseInfo" } },
          placements: { type: "array", items: { $ref: "#/components/schemas/PlacementInfo" } },
        },
      },
      CourseInfo: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          degree: { type: "string" },
          duration: { type: "integer" },
          fees: { type: "number" },
          examsAccepted: { type: "array", items: { type: "string" } },
        },
      },
      PlacementInfo: {
        type: "object",
        properties: {
          year: { type: "integer" },
          avgPackage: { type: "number" },
          medianPackage: { type: "number" },
          highestPackage: { type: "number" },
          lowestPackage: { type: "number", nullable: true },
          placementRate: { type: "number" },
          totalStudents: { type: "integer", nullable: true },
          totalPlaced: { type: "integer", nullable: true },
        },
      },
      CompareCollege: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          slug: { type: "string" },
          city: { type: "string" },
          state: { type: "string" },
          type: { type: "string" },
          established: { type: "integer", nullable: true },
          logoUrl: { type: "string", nullable: true },
          avgRating: { type: "number" },
          reviewCount: { type: "integer" },
          avgFees: { type: "number" },
          topCourse: { type: "string", nullable: true },
          latestPlacement: { $ref: "#/components/schemas/PlacementInfo" },
        },
      },
      PredictorInput: {
        type: "object",
        required: ["exam", "rank", "category"],
        properties: {
          exam: { type: "string", example: "JEE Main" },
          rank: { type: "integer", minimum: 1, example: 15000 },
          category: { type: "string", enum: ["General", "OBC-NCL", "SC", "ST", "EWS"] },
          gender: { type: "string", enum: ["Gender-Neutral", "Female-Only"], default: "Gender-Neutral" },
        },
      },
      PredictorResponse: {
        type: "object",
        properties: {
          exam: { type: "string" },
          rank: { type: "integer" },
          category: { type: "string" },
          highProbability: { type: "array", items: { $ref: "#/components/schemas/PredictorResult" } },
          mediumProbability: { type: "array", items: { $ref: "#/components/schemas/PredictorResult" } },
          lowProbability: { type: "array", items: { $ref: "#/components/schemas/PredictorResult" } },
          totalResults: { type: "integer" },
        },
      },
      PredictorResult: {
        type: "object",
        properties: {
          collegeName: { type: "string" },
          collegeSlug: { type: "string" },
          courseName: { type: "string" },
          closingRank: { type: "integer" },
          openingRank: { type: "integer" },
          year: { type: "integer" },
          probability: { type: "string", enum: ["HIGH", "MEDIUM", "LOW"] },
        },
      },
      CreateReviewInput: {
        type: "object",
        required: ["collegeId", "rating", "title", "content"],
        properties: {
          collegeId: { type: "string" },
          rating: { type: "number", minimum: 1, maximum: 5 },
          title: { type: "string", minLength: 5, maxLength: 200 },
          content: { type: "string", minLength: 20, maxLength: 5000 },
        },
      },
      CreateQuestionInput: {
        type: "object",
        required: ["collegeId", "title", "body"],
        properties: {
          collegeId: { type: "string" },
          title: { type: "string", minLength: 10, maxLength: 300 },
          body: { type: "string", minLength: 20, maxLength: 5000 },
        },
      },
      CreateAnswerInput: {
        type: "object",
        required: ["questionId", "body"],
        properties: {
          questionId: { type: "string" },
          body: { type: "string", minLength: 10, maxLength: 5000 },
        },
      },
      CreateVoteInput: {
        type: "object",
        required: ["answerId", "value"],
        properties: {
          answerId: { type: "string" },
          value: { type: "integer", enum: [1, -1], description: "1 = upvote, -1 = downvote" },
        },
      },
      SignUpInput: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8, description: "Min 8 chars, 1 uppercase, 1 number" },
        },
      },
    },
  },
};

export default swaggerSpec;
