
import re
import time
import uuid
from datetime import datetime, timezone

import sentry_sdk
from bson import ObjectId
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database.mongodb import database
from app.agent.gemini_agent import generate_answer


router = APIRouter(prefix="/api/memories", tags=["Memories"])
memories_collection = database["memories"]


# ==================================================
# REQUEST MODELS
# ==================================================

class MemoryCreate(BaseModel):
    content: str = Field(min_length=1)
    category: str = "General"


class MemoryRetrieve(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)


class AgentAsk(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)
    conversation_id: str | None = None


# ==================================================
# TEXT PROCESSING
# ==================================================

STOP_WORDS = {
    "a", "an", "the", "is", "are", "was", "were",
    "i", "me", "my", "mine", "you", "your",
    "what", "when", "where", "who", "why", "how",
    "do", "does", "did", "can", "could", "would",
    "and", "or", "but", "to", "of", "in", "on",
    "for", "with", "about", "remember", "tell",
    "please", "it", "this", "that", "which",
    "using", "used", "use", "has", "have",
    "power", "powered", "provide", "provides"
}


SYNONYMS = {
    "technologies": "technology",
    "technology": "technology",
    "tech": "technology",
    "stack": "technology",
    "tools": "technology",

    "frameworks": "framework",
    "framework": "framework",

    "databases": "database",
    "datastore": "database",

    "libraries": "library",
    "services": "service",
    "models": "model",
    "platforms": "platform"
}


QUERY_EXPANSIONS = {
    "technology": {
        "technology",
        "tech",
        "stack",
        "tools",
        "framework",
        "database",
        "library",
        "platform",
        "service",
        "react",
        "vite",
        "python",
        "fastapi",
        "mongodb",
        "gemini",
        "sentry"
    },

    "framework": {
        "framework",
        "react",
        "fastapi"
    },

    "database": {
        "database",
        "mongodb",
        "atlas"
    },

    "project": {
        "project",
        "application",
        "app"
    }
}


def tokenize(text: str) -> set:

    words = re.findall(
        r"\b[a-zA-Z0-9]+\b",
        text.lower()
    )

    normalized_words = set()

    for word in words:

        if word in STOP_WORDS or len(word) <= 1:
            continue

        normalized_words.add(
            SYNONYMS.get(word, word)
        )

    return normalized_words


def normalize_content(text: str) -> str:

    return " ".join(
        re.findall(
            r"\b[a-zA-Z0-9]+\b",
            text.lower()
        )
    )


# ==================================================
# MEMORY RETRIEVAL
# ==================================================


def retrieve_ranked(query: str, top_k: int):

    started = time.perf_counter()

    normalized_query = normalize_content(query)
    base_words = tokenize(query)

    if not base_words:
        return [], 0, 0

    # Understand common ways users describe the same intent.
    intent_groups = {
        "development": {
            "development", "coding", "programming", "code",
            "codingstyle", "style", "preference", "preferences",
            "commands", "powershell", "guidance", "beginner",
            "explanations", "practical", "examples"
        },
        "projects": {
            "project", "projects", "built", "build",
            "developed", "created", "application", "app",
            "threatlens", "decisioniq", "contextvault"
        },
        "experience": {
            "experience", "experiences", "participated",
            "participation", "hackathon", "hackathons",
            "certificates", "leadership", "volunteering",
            "youth4impact"
        },
        "technology": {
            "technology", "technologies", "tech", "stack",
            "tools", "framework", "database", "software",
            "react", "vite", "python", "fastapi",
            "mongodb", "atlas", "gemini", "sentry"
        }
    }

    # Expand query according to its intent.
    query_words = set(base_words)
    detected_intents = set()

    for intent, terms in intent_groups.items():

        if query_words.intersection(terms):
            detected_intents.add(intent)
            query_words.update(terms)

    # Include existing technology and project expansions.
    for word in list(query_words):
        query_words.update(
            QUERY_EXPANSIONS.get(word, set())
        )

    with sentry_sdk.start_span(
        name="Fetch active memories",
        attributes={"sentry.op": "db.query"}
    ):
        memories = list(
            memories_collection.find(
                {"status": "active"}
            ).sort("created_at", -1)
        )

    # Remove exact duplicate memories.
    unique_memories = []
    seen_contents = set()

    for memory in memories:

        content = memory.get("content", "")
        normalized = normalize_content(content)

        if not normalized or normalized in seen_contents:
            continue

        seen_contents.add(normalized)
        unique_memories.append(memory)

    total_documents = len(unique_memories)

    tokenized_memories = []
    document_frequency = {}

    for memory in unique_memories:

        content = memory.get("content", "")
        memory_words = tokenize(content)

        # Normalize variations of preference-related words.
        memory_aliases = {
            "prefers": "preference",
            "prefer": "preference",
            "preferences": "preference",
            "programming": "programming",
            "coding": "coding"
        }

        memory_words = {
            memory_aliases.get(word, word)
            for word in memory_words
        }

        if not memory_words:
            continue

        tokenized_memories.append((memory, memory_words))

        for word in memory_words:
            document_frequency[word] = (
                document_frequency.get(word, 0) + 1
            )

    ranked = []

    with sentry_sdk.start_span(
        name="Rank memory relevance",
        attributes={"sentry.op": "memory.ranking"}
    ) as span:

        word_weights = {}

        for word in query_words:
            frequency = document_frequency.get(word, 0)

            word_weights[word] = (
                1 + (
                    total_documents / (1 + frequency)
                ) ** 0.5
            )

        total_query_weight = sum(word_weights.values()) or 1

        technology_terms = {
            "react", "vite", "python", "fastapi",
            "mongodb", "atlas", "gemini", "sentry"
        }

        for memory, memory_words in tokenized_memories:

            matched = query_words.intersection(memory_words)

            # Do not discard a memory unless it has no relevant match.
            if not matched:
                continue

            matched_weight = sum(
                word_weights[word] for word in matched
            )

            coverage = (
                matched_weight / total_query_weight
            ) * 100

            precision = (
                len(matched) / max(len(memory_words), 1)
            ) * 100

            score = coverage * 0.85 + precision * 0.15

            # Reward exact phrase matches.
            normalized_memory = normalize_content(
                memory.get("content", "")
            )

            if normalized_query and normalized_query in normalized_memory:
                score += 10

            # Reward memories relevant to detected question intent.
            for intent in detected_intents:

                intent_matches = (
                    memory_words.intersection(
                        intent_groups[intent]
                    )
                )

                if intent_matches:
                    score += min(len(intent_matches) * 3, 15)

            # Technology-specific relevance.
            if "technology" in detected_intents:

                technology_matches = (
                    memory_words.intersection(technology_terms)
                )

                score += min(len(technology_matches) * 4, 20)

            score = round(min(score, 100), 2)

            created_at = memory.get("created_at")

            if isinstance(created_at, datetime):
                created_at = created_at.isoformat()
            elif created_at is not None:
                created_at = str(created_at)

            ranked.append({
                "id": str(memory["_id"]),
                "content": memory.get("content", ""),
                "category": memory.get("category", "General"),
                "relevance_score": score,
                "matched_keywords": sorted(matched),
                "created_at": created_at
            })

        ranked.sort(
            key=lambda item: item["relevance_score"],
            reverse=True
        )

        span.set_attribute("memory.match_count", len(ranked))
        span.set_attribute("memory.documents_scanned", len(memories))
        span.set_attribute("memory.unique_documents", total_documents)

    duration = round(
        (time.perf_counter() - started) * 1000,
        2
    )

    return (
        ranked[:top_k],
        len(ranked),
        duration
    )


# ==================================================
# CREATE MEMORY
# ==================================================

@router.post("/")
def create_memory(memory: MemoryCreate):

    document = {
        "content": memory.content,
        "category": memory.category,
        "created_at": datetime.now(timezone.utc),
        "status": "active"
    }

    result = memories_collection.insert_one(
        document
    )

    return {
        "id": str(result.inserted_id),
        "content": document["content"],
        "category": document["category"],
        "status": document["status"]
    }


# ==================================================
# GET MEMORIES
# ==================================================

@router.get("/")
def get_memories(search: str = ""):

    query = {
        "status": "active"
    }

    if search:

        query["content"] = {
            "$regex": re.escape(search),
            "$options": "i"
        }

    results = memories_collection.find(
        query
    ).sort(
        "created_at", -1
    )

    return [
        {
            "id": str(item["_id"]),
            "content": item["content"],
            "category": item.get(
                "category", "General"
            ),
            "status": item.get(
                "status", "active"
            ),
            "created_at": item["created_at"].isoformat()
        }
        for item in results
    ]


# ==================================================
# RETRIEVE MEMORIES API
# ==================================================

@router.post("/retrieve")
def retrieve_memories(request: MemoryRetrieve):

    results, total, duration = retrieve_ranked(
        request.query,
        request.top_k
    )

    return {
        "query": request.query,
        "total_matches": total,
        "duration_ms": duration,
        "results": results
    }


# ==================================================
# GEMINI AI AGENT
# ==================================================

@router.post("/ask")
def ask_agent(request: AgentAsk):

    conversation_id = (
        request.conversation_id
        or str(uuid.uuid4())
    )

    with sentry_sdk.new_scope() as scope:

        scope.set_attribute(
            "gen_ai.conversation.id",
            conversation_id
        )

        with sentry_sdk.start_span(
            name="invoke_agent ContextVault Memory Agent",
            attributes={
                "sentry.op": "gen_ai.invoke_agent",
                "gen_ai.operation.name": "invoke_agent",
                "gen_ai.agent.name": "ContextVault Memory Agent"
            }
        ) as agent_span:

            results, total, duration = retrieve_ranked(
                request.query,
                request.top_k
            )

            answer_data = generate_answer(
                request.query,
                results
            )

            total_tokens = (
                answer_data["input_tokens"]
                + answer_data["output_tokens"]
            )

            agent_span.set_attribute(
                "memory.retrieved_count",
                len(results)
            )

            agent_span.set_attribute(
                "memory.total_matches",
                total
            )

            agent_span.set_attribute(
                "memory.retrieval_duration_ms",
                duration
            )

            agent_span.set_attribute(
                "gen_ai.usage.input_tokens",
                answer_data["input_tokens"]
            )

            agent_span.set_attribute(
                "gen_ai.usage.output_tokens",
                answer_data["output_tokens"]
            )

            agent_span.set_attribute(
                "gen_ai.usage.total_tokens",
                total_tokens
            )

    return {
        "conversation_id": conversation_id,
        "answer": answer_data["answer"],
        "model": answer_data["model"],
        "input_tokens": answer_data["input_tokens"],
        "output_tokens": answer_data["output_tokens"],
        "total_tokens": total_tokens,
        "retrieval_duration_ms": duration,
        "total_matches": total,
        "sources": results
    }


# ==================================================
# DELETE MEMORY
# ==================================================

@router.delete("/{memory_id}")
def delete_memory(memory_id: str):

    if not ObjectId.is_valid(memory_id):

        raise HTTPException(
            status_code=400,
            detail="Invalid memory ID"
        )

    result = memories_collection.delete_one(
        {
            "_id": ObjectId(memory_id)
        }
    )

    if result.deleted_count == 0:

        raise HTTPException(
            status_code=404,
            detail="Memory not found"
        )

    return {
        "message": "Memory deleted successfully"
    }
