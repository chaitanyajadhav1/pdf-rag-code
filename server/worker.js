import { Worker } from "bullmq";
import { PDFLoader } from "langchain/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import "dotenv/config";

// BullMQ worker
const worker = new Worker(
  "file-upload-queue",
  async (job) => {
    console.log("📥 Processing job:", job.name, job.data);

    const { path } = job.data;

    // 1. Load PDF
    const loader = new PDFLoader(path);
    const docs = await loader.load();

    // 2. Generate embeddings
    const embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-small",
      apiKey: process.env.OPENAI_API_KEY,
    });

    // 3. Store in Qdrant
    await QdrantVectorStore.fromDocuments(docs, embeddings, {
      url: process.env.QDRANT_URL,
      collectionName: process.env.QDRANT_COLLECTION,
    });

    console.log(`✅ Job ${job.id} completed: ${docs.length} docs stored`);
  },
  {
    connection: {
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT, 10),
    },
  }
);

worker.on("completed", (job) => {
  console.log(`🎉 Job ${job.id} finished successfully`);
});

worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err);
});
