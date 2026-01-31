
import { PrismaClient } from '@prisma/client';
import { generateStoriesBatch } from '../services/geminiService';

const prisma = new PrismaClient();

/**
 * Process all pending raw items in chunks of 10 to maximize API quota efficiency.
 */
async function processPendingItems() {
  console.log("--- Starting Batch Article Generation (Quota Optimized) ---");

  // 1. Fetch all pending raw items
  const pendingItems = await prisma.raw_item.findMany({
    where: { status: 'PENDING' },
    include: {
      source: {
        include: { institution: true }
      }
    }
  });

  if (pendingItems.length === 0) {
    console.log("No pending items found.");
    return;
  }

  // 2. Chunk items into batches of 10
  const BATCH_SIZE = 10;
  for (let i = 0; i < pendingItems.length; i += BATCH_SIZE) {
    const currentBatch = pendingItems.slice(i, i + BATCH_SIZE);
    
    console.log(`Processing batch of ${currentBatch.length} items...`);

    const formattedBatch = currentBatch.map(it => ({
      id: it.id,
      title: it.title,
      rawHtml: it.raw_html || "",
      url: it.url,
      website: it.source.institution.official_website
    }));

    try {
      // 3. One single Gemini Call for up to 10 articles
      const processedStories = await generateStoriesBatch(formattedBatch);

      for (const story of processedStories) {
        const originalItem = currentBatch.find(it => it.id === story.originalId);
        if (!originalItem) continue;

        // 4. Upsert to Stories Table
        // Slug generation ensures unique identity
        const slug = originalItem.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

        await prisma.story.upsert({
          where: { slug: slug },
          update: {
            content: story.content,
            key_facts: story.keyFacts,
            updated_at: new Date()
          },
          create: {
            institution_id: originalItem.source.institution_id,
            raw_item_id: originalItem.id,
            title: story.title,
            content: story.content,
            key_facts: story.keyFacts,
            next_steps: story.nextSteps,
            slug: slug,
            category: originalItem.source.source_type === 'OFFICIAL' ? 'Official Announcement' : 'Campus Report',
            verification_status: story.verificationStatus,
          }
        });

        // 5. Mark as processed
        await prisma.raw_item.update({
          where: { id: originalItem.id },
          data: { status: 'PROCESSED' }
        });
      }
      
      console.log(`Successfully processed batch ending at index ${i + currentBatch.length}`);
    } catch (err) {
      console.error("Batch processing failed:", err);
      // Mark batch as failed
      for (const item of currentBatch) {
        await prisma.raw_item.update({
          where: { id: item.id },
          data: { status: 'FAILED' }
        });
      }
    }
  }

  console.log("--- Batch Processing Complete ---");
}

// Example usage trigger
// processPendingItems();
