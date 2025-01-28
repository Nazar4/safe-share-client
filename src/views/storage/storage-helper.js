import { TYPE_FOLDER } from '@/helpers/constants.js'

export const transformToUIDataFormat = (node, keyPrefix = '0') => {
  const result = {
    key: keyPrefix,
    data: {
      id: node.id,
      name: node.name,
      path: node.path,
      size: Number(node.size),
      type: node.type,
      createdAt: node.createdAt
    }
  }
  if (node.children && node.children.length > 0) {
    result.children = node.children.map((child, index) =>
      transformToUIDataFormat(child, `${keyPrefix ? `${keyPrefix}-` : ''}${index}`)
    )
  }

  return result
}

export const transformToUISelectFormat = (node, keyPrefix = '0') => {
  const result = {
    key: keyPrefix,
    label: node.name,
    path: node.path,
    icon: 'pi pi-folder'
  }
  if (node.children && node.children.length > 0) {
    result.children = node.children.map((child, index) =>
      transformToUISelectFormat(child, `${keyPrefix ? `${keyPrefix}-` : ''}${index}`)
    )
  }
  return result
}

export function buildResourceTree(resources) {
  // .slice(1) is needed to remove root slash
  const parsePath = (path) => path.trim().slice(1).split('/')

  const addToTree = (node, pathSegments, resource, currentPath = '') => {
    if (pathSegments.length === 0) {
      node.children.push({
        id: resource.id,
        name: resource.name,
        path: resource.path,
        size: Number(resource.size),
        type: resource.type,
        createdAt: resource.createdAt,
        children: []
      })
      return
    }

    const [currentSegment, ...remainingSegments] = pathSegments

    let folder = node.children.find((child) => child.type === TYPE_FOLDER && child.name === currentSegment)

    if (!folder) {
      folder = {
        id: undefined,
        name: currentSegment,
        path: `${currentPath}/${currentSegment}`,
        type: TYPE_FOLDER,
        size: 0,
        createdAt: null,
        children: []
      }
      node.children.push(folder)
    }

    addToTree(folder, remainingSegments, resource, folder.path)
  }

  const root = {
    name: 'root',
    path: '/',
    type: TYPE_FOLDER,
    size: 0,
    createdAt: null,
    children: []
  }

  for (const resource of resources) {
    const pathSegments = resource.path.length !== 1 ? parsePath(resource.path) : []
    addToTree(root, pathSegments, resource)
  }

  const calculateFolderProperties = (node) => {
    if (node.type === TYPE_FOLDER) {
      let totalSize = 0
      let oldestDate = null

      for (const child of node.children) {
        calculateFolderProperties(child)
        totalSize += Number(child.size)
        if (child.createdAt) {
          oldestDate = oldestDate
            ? new Date(Math.min(new Date(oldestDate), new Date(child.createdAt)))
            : child.createdAt
        }
      }

      node.size = Number(totalSize)
      node.createdAt = oldestDate
    }
  }

  calculateFolderProperties(root)

  return root
}

export function filterFiles(node) {
  if (node.children) {
    node.children = node.children.filter(isFile)
  }

  return node
}

function isFile(node) {
  if (node.type !== TYPE_FOLDER) {
    return false
  }

  if (node.children) {
    node.children = node.children.filter(isFile)
  }

  return true
}

export function getNodePathByKey(nodeList, key = '') {
  for (const node of nodeList) {
    if (node.key === key) {
      return node.path
    }

    if (node.children) {
      const found = getNodePathByKey(node.children, key)
      if (found) {
        return found
      }
    }
  }

  return undefined
}

export function getEntityType(entity) {
  return entity.type === TYPE_FOLDER ? 'folder' : 'file'
}
