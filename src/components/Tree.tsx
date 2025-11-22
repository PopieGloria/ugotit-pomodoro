import { motion } from 'framer-motion'
import { secondsToHuman } from '~/utils/timer'
import { getTreeGrowthPercent, getMaxLevel } from '~/services/treeService'
import type { TreeData } from '~/types'

interface TreeProps {
  tree?: TreeData
  loading?: boolean
}

const prefersReducedMotion = () => {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Tree growth stages with visual representations
const getTreeStage = (level: number): { name: string; emoji: string; description: string } => {
  if (level === 0) return { name: 'Seed', emoji: '🌱', description: 'Just sprouted' }
  if (level === 1) return { name: 'Seedling', emoji: '🌿', description: 'Starting to grow' }
  if (level === 2) return { name: 'Young Plant', emoji: '🌱🌿', description: 'Growing stronger' }
  if (level === 3) return { name: 'Bush', emoji: '🪴', description: 'Full of life' }
  if (level === 4) return { name: 'Small Tree', emoji: '🌲', description: 'Reaching up' }
  if (level === 5) return { name: 'Tree', emoji: '🌳', description: 'Strong and tall' }
  if (level === 6) return { name: 'Ancient Tree', emoji: '🌲🌲', description: 'Wise and mighty' }
  return { name: 'Legendary Tree', emoji: '🌳✨', description: 'Transcendent growth' }
}

export const Tree = ({ tree, loading = false }: TreeProps) => {
  const defaultTree: TreeData = {
    wateredSeconds: 0,
    level: 0,
    experience: 0,
  }

  const displayTree = tree ?? defaultTree
  const stage = getTreeStage(displayTree.level)
  const growthPercent = getTreeGrowthPercent(displayTree)
  const maxLevel = getMaxLevel()
  const isMaxLevel = displayTree.level >= maxLevel
  const usesReducedMotion = prefersReducedMotion()

  return (
    <section className="card tree-card">
      <div className="card-header">
        <div>
          <p className="eyebrow">Your growth tree</p>
          <h2>{stage.name}</h2>
          <p className="helper">{stage.description}</p>
        </div>
      </div>

      {loading ? (
        <div className="tree-loading">Loading your tree...</div>
      ) : (
        <>
          <motion.div
            className="tree-display"
            initial={usesReducedMotion ? undefined : { scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={usesReducedMotion ? {} : { duration: 0.5, delay: 0.1 }}
          >
            <span className="tree-emoji">{stage.emoji}</span>
          </motion.div>

          <div className="tree-stats">
            <div className="stat">
              <span className="stat-label">Total watered</span>
              <strong>{secondsToHuman(displayTree.wateredSeconds)}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">Level</span>
              <strong>
                {displayTree.level}/{maxLevel}
              </strong>
            </div>
          </div>

          {!isMaxLevel && (
            <>
              <div className="progress-track growth-track">
                <motion.div
                  className="progress-value growth-progress"
                  animate={{ width: `${growthPercent}%` }}
                  transition={usesReducedMotion ? {} : { duration: 0.4 }}
                />
              </div>
              <p className="growth-label">
                Level {displayTree.level + 1} progress: {Math.round(growthPercent)}%
              </p>
            </>
          )}

          {isMaxLevel && (
            <div className="max-level-message">
              <p>🎉 Maximum level reached! Your tree has reached its full potential.</p>
            </div>
          )}

          <div className="tree-info">
            <p className="tree-hint">
              Keep focusing to grow your tree. Each focus session helps it flourish!
            </p>
          </div>
        </>
      )}
    </section>
  )
}
